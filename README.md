# 🔐 WhatsApp Session Generator

A complete **WhatsApp Session Generator** with both **QR Code** and **Pairing Code** authentication methods. Built with a stunning yellow-themed UI featuring smooth animations and background effects.

![Preview](https://img.shields.io/badge/Status-Active-brightgreen)
![Node](https://img.shields.io/badge/Node-%3E%3D18-yellow)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔑 **QR Code Login** | Scan QR code with WhatsApp to connect |
| 🔢 **Pairing Code** | Enter 8-digit pairing code for quick connection |
| 🎨 **Yellow Theme UI** | Beautiful animated interface with gradient effects |
| ⚡ **Real-time Updates** | Live connection status via Socket.IO |
| 🔒 **Secure Sessions** | Encrypted session key generation |
| 💬 **Auto Delivery** | Session key sent directly to WhatsApp |
| 🌐 **Deploy Ready** | One-click deploy to Render |

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ 
- **npm** or **yarn**

### Local Development

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd whatsapp-session-generator

# 2. Install dependencies
npm run install:all

# 3. Start development servers
npm run dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3000

### Production Build

```bash
# Build frontend
cd frontend && npm run build

# Start backend
cd ../backend && npm start
```

## 🌐 Deploy on Render

### One-Click Deploy

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

### Manual Deploy

1. **Fork/Upload** this repository to GitHub
2. **Create New Web Service** on Render
3. **Connect** your GitHub repository
4. **Configure**:
   - **Build Command**: `cd backend && npm install && cd ../frontend && npm install && npm run build`
   - **Start Command**: `cd backend && npm start`
   - **Plan**: Standard (for persistent disk)
5. **Add Disk**:
   - Name: `sessions`
   - Mount Path: `/tmp/sessions`
   - Size: 1 GB
6. **Deploy!**

### Using render.yaml

```bash
# Deploy using blueprint
cd whatsapp-session-generator
render blueprint apply
```

## 📁 Project Structure

```
whatsapp-session-generator/
├── backend/
│   ├── server.js          # Express + Socket.IO server
│   ├── package.json       # Backend dependencies
│   └── .env.example       # Environment template
├── frontend/
│   ├── src/
│   │   ├── App.tsx        # Main React component
│   │   ├── hooks/         # Custom hooks
│   │   ├── lib/           # Utilities
│   │   └── types/         # TypeScript types
│   ├── package.json       # Frontend dependencies
│   └── vite.config.ts     # Vite configuration
├── render.yaml            # Render deployment config
├── package.json           # Root package.json
└── README.md              # This file
```

## 🎨 UI Preview

### Yellow Theme Features

- **Animated Background**: Floating orbs with gradient effects
- **Glass Morphism**: Translucent cards with blur effects
- **Smooth Animations**: Framer Motion powered transitions
- **Responsive Design**: Works on all screen sizes
- **Connection Status**: Real-time status indicators

### Screenshots

1. **Home Page**: Method selection (QR Code / Pairing Code)
2. **QR Display**: Scan-ready QR code with loading indicator
3. **Pairing Code**: 8-digit code display with copy button
4. **Success**: Session key with user info

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/sessions` | GET | List active sessions |
| `/api/session/:id` | GET | Get session details |
| `/api/session/:id` | DELETE | Delete session |

## 📡 Socket.IO Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `initSession` | `{ phoneNumber, method }` | Start new session |
| `disconnectSession` | `{ sessionId }` | Disconnect session |
| `getStatus` | `{ sessionId }` | Get session status |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `sessionCreated` | `{ sessionId, method }` | Session initialized |
| `qr` | `{ qr, raw }` | QR code data URL |
| `pairingCode` | `{ code, phoneNumber }` | Pairing code |
| `connected` | `{ userInfo, sessionKey }` | Connection success |
| `disconnected` | `{ reason, willReconnect }` | Connection closed |
| `status` | `{ status, message }` | Status update |
| `error` | `{ message }` | Error occurred |

## ⚙️ Environment Variables

### Backend (.env)

```env
PORT=3000
NODE_ENV=production
SESSION_DIR=./sessions
LOG_LEVEL=silent
```

### Frontend (.env)

```env
VITE_SOCKET_URL=http://localhost:3000
```

## 🔒 Security Notes

- Session data is stored in `/tmp/sessions` (persistent on Render)
- Session keys are unique and cryptographically secure
- QR codes expire after connection
- Pairing codes are single-use

## 🛠️ Technologies

### Backend
- **Express.js** - Web framework
- **Socket.IO** - Real-time communication
- **Baileys** - WhatsApp Web API
- **QRCode** - QR code generation

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Vite** - Build tool

## 📝 License

MIT License - feel free to use for personal or commercial projects.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

## ⚠️ Disclaimer

This project is for educational purposes. Use responsibly and in accordance with WhatsApp's Terms of Service.

---

**Made with 💛 using Baileys & Socket.IO**
