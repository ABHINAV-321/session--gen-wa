/**
 * WhatsApp Session Generator Backend
 * Supports both QR Code and Pairing Code
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const pino = require('pino');
const fs = require('fs-extra');
const crypto = require('crypto');
const path = require('path');
const QRCode = require('qrcode');

const {
  default: makeWASocket,
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  Browsers
} = require('@whiskeysockets/baileys');

require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Logger
const logger = pino({ level: process.env.LOG_LEVEL || 'silent' });

// Session management
const sessions = new Map();
const SESSION_DIR = process.env.SESSION_DIR || './sessions';

// Generate unique session ID
function generateSessionId() {
  return crypto.randomBytes(8).toString('hex');
}

// Generate session key
function generateSessionKey() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomBytes = crypto.randomBytes(12).toString('hex').toUpperCase();
  return `WAS-${timestamp}-${randomBytes}`;
}

// Generate pairing code
async function generatePairingCode(sock, phoneNumber) {
  try {
    // Format phone number
    const formattedNumber = phoneNumber.replace(/[^0-9]/g, '');
    const fullNumber = formattedNumber.startsWith('1') || formattedNumber.startsWith('7') 
      ? formattedNumber 
      : formattedNumber;
    
    const code = await sock.requestPairingCode(fullNumber);
    return code;
  } catch (error) {
    logger.error('Error generating pairing code:', error);
    throw error;
  }
}

// Create WhatsApp connection
async function createWhatsAppConnection(sessionId, phoneNumber = null) {
  const sessionPath = path.join(SESSION_DIR, sessionId);
  await fs.ensureDir(sessionPath);

  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    browser: Browsers.macOS('Chrome'),
    generateHighQualityLinkPreview: true,
    syncFullHistory: false,
    markOnlineOnConnect: true,
    keepAliveIntervalMs: 30000,
    retryRequestDelayMs: 250,
    maxMsgRetryCount: 5,
    connectTimeoutMs: 60000,
    defaultQueryTimeoutMs: 60000,
    emitOwnEvents: true,
    fireInitQueries: true,
    shouldSyncHistoryMessage: () => false,
    shouldIgnoreJid: () => false,
    linkPreviewImageThumbnailWidth: 192,
    transactionOpts: { maxCommitRetries: 10, delayBetweenTriesMs: 3000 },
    getMessage: async () => undefined,
  });

  const sessionData = {
    sock,
    sessionId,
    sessionKey: null,
    phoneNumber,
    status: 'connecting',
    qrCode: null,
    pairingCode: null,
    userInfo: null,
    connected: false
  };

  sessions.set(sessionId, sessionData);

  // Connection update handler
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    // Handle QR code
    if (qr) {
      sessionData.qrCode = qr;
      
      // Generate QR code data URL
      const qrDataUrl = await QRCode.toDataURL(qr, {
        width: 400,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      io.to(sessionId).emit('qr', { 
        qr: qrDataUrl,
        raw: qr 
      });
      
      sessionData.status = 'qr_ready';
      io.to(sessionId).emit('status', { status: 'qr_ready', message: 'Scan QR code with WhatsApp' });
      
      logger.info(`QR Code generated for session: ${sessionId}`);
    }

    // Generate pairing code if phone number provided
    if (phoneNumber && !sessionData.pairingCode && !sock.user) {
      try {
        const code = await generatePairingCode(sock, phoneNumber);
        sessionData.pairingCode = code;
        sessionData.status = 'pairing_code_ready';
        
        io.to(sessionId).emit('pairingCode', { 
          code,
          phoneNumber 
        });
        
        io.to(sessionId).emit('status', { 
          status: 'pairing_code_ready', 
          message: 'Enter pairing code in WhatsApp' 
        });
        
        logger.info(`Pairing code generated for session: ${sessionId}`);
      } catch (error) {
        logger.error('Failed to generate pairing code:', error);
      }
    }

    // Handle connection
    if (connection === 'open') {
      sessionData.connected = true;
      sessionData.status = 'connected';
      sessionData.userInfo = sock.user;
      
      // Generate session key
      const sessionKey = generateSessionKey();
      sessionData.sessionKey = sessionKey;
      
      // Save session info
      const sessionInfo = {
        sessionId,
        sessionKey,
        generatedAt: new Date().toISOString(),
        userInfo: {
          id: sock.user.id,
          name: sock.user.name,
          phone: sock.user.id.split(':')[0]
        }
      };
      
      await fs.writeFile(
        path.join(sessionPath, 'session_info.json'),
        JSON.stringify(sessionInfo, null, 2)
      );

      // Send session key to WhatsApp
      try {
        await sock.sendMessage(sock.user.id, {
          text: `🔐 *WhatsApp Session Key*\n\n\`${sessionKey}\`\n\n⚠️ Keep this key secure!`
        });
      } catch (err) {
        logger.error('Failed to send session key to WhatsApp:', err);
      }

      io.to(sessionId).emit('connected', {
        userInfo: sessionData.userInfo,
        sessionKey
      });
      
      io.to(sessionId).emit('status', { 
        status: 'connected', 
        message: 'Successfully connected!' 
      });

      logger.info(`Session connected: ${sessionId}`);
    }

    // Handle disconnection
    if (connection === 'close') {
      const shouldReconnect = 
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      
      sessionData.connected = false;
      sessionData.status = shouldReconnect ? 'reconnecting' : 'logged_out';
      
      io.to(sessionId).emit('disconnected', { 
        reason: lastDisconnect?.error?.message || 'Unknown',
        willReconnect: shouldReconnect
      });
      
      io.to(sessionId).emit('status', { 
        status: sessionData.status, 
        message: shouldReconnect ? 'Reconnecting...' : 'Logged out' 
      });

      if (!shouldReconnect) {
        sessions.delete(sessionId);
        await fs.remove(sessionPath);
      }
    }
  });

  // Credentials update
  sock.ev.on('creds.update', saveCreds);

  return sessionData;
}

// Socket.IO connection handling
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  // Initialize session
  socket.on('initSession', async ({ phoneNumber, method }) => {
    const sessionId = generateSessionId();
    socket.join(sessionId);
    socket.sessionId = sessionId;
    
    logger.info(`Initializing session: ${sessionId}, method: ${method}`);
    
    try {
      await createWhatsAppConnection(sessionId, method === 'pairing' ? phoneNumber : null);
      
      socket.emit('sessionCreated', { 
        sessionId,
        method,
        message: method === 'pairing' ? 'Generating pairing code...' : 'Generating QR code...'
      });
    } catch (error) {
      logger.error('Error creating session:', error);
      socket.emit('error', { message: 'Failed to create session' });
    }
  });

  // Get session status
  socket.on('getStatus', async ({ sessionId }) => {
    const session = sessions.get(sessionId);
    if (session) {
      socket.emit('status', { 
        status: session.status,
        connected: session.connected,
        userInfo: session.userInfo,
        sessionKey: session.sessionKey
      });
    } else {
      socket.emit('status', { status: 'not_found' });
    }
  });

  // Disconnect session
  socket.on('disconnectSession', async ({ sessionId }) => {
    const session = sessions.get(sessionId);
    if (session && session.sock) {
      await session.sock.logout();
      sessions.delete(sessionId);
    }
    socket.emit('sessionDisconnected');
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

// API Routes

// Get all active sessions
app.get('/api/sessions', (req, res) => {
  const sessionList = Array.from(sessions.entries()).map(([id, data]) => ({
    sessionId: id,
    status: data.status,
    connected: data.connected,
    userInfo: data.userInfo ? {
      name: data.userInfo.name,
      phone: data.userInfo.id.split(':')[0]
    } : null
  }));
  
  res.json({ sessions: sessionList });
});

// Get session details
app.get('/api/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);
  
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }
  
  res.json({
    sessionId,
    status: session.status,
    connected: session.connected,
    userInfo: session.userInfo,
    hasQrCode: !!session.qrCode,
    hasPairingCode: !!session.pairingCode,
    sessionKey: session.sessionKey
  });
});

// Delete session
app.delete('/api/session/:sessionId', async (req, res) => {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);
  
  if (session && session.sock) {
    await session.sock.logout();
  }
  
  sessions.delete(sessionId);
  await fs.remove(path.join(SESSION_DIR, sessionId));
  
  res.json({ message: 'Session deleted' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    activeSessions: sessions.size,
    timestamp: new Date().toISOString()
  });
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  console.log(`\n🚀 WhatsApp Session Generator Server`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`📁 Session Directory: ${SESSION_DIR}\n`);
});

// Cleanup on exit
process.on('SIGINT', async () => {
  console.log('\n\n👋 Shutting down...');
  
  for (const [sessionId, session] of sessions) {
    if (session.sock) {
      await session.sock.end();
    }
  }
  
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGTERM', async () => {
  console.log('\n\n👋 Shutting down...');
  
  for (const [sessionId, session] of sessions) {
    if (session.sock) {
      await session.sock.end();
    }
  }
  
  server.close(() => {
    process.exit(0);
  });
});
