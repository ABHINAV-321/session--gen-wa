import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Smartphone, 
  QrCode, 
  Key, 
  Copy, 
  Check, 
  RefreshCw, 
  Power,
  MessageCircle,
  Shield,
  Zap,
  Globe,
  Wifi,
  AlertCircle,
  Loader2
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useSocket } from '@/hooks/useSocket'
import { cn, copyToClipboard } from '@/lib/utils'
import { ConnectionMethod } from '@/types'

// Animated Background Component
function AnimatedBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Gradient base */}
      <div className="absolute inset-0 animated-gradient opacity-30" />
      
      {/* Floating orbs */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 100 + i * 50,
            height: 100 + i * 50,
            background: `radial-gradient(circle, rgba(251, 191, 36, ${0.3 - i * 0.04}) 0%, transparent 70%)`,
            left: `${10 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 20, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 5 + i,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.5,
          }}
        />
      ))}
      
      {/* Grid pattern */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(234, 179, 8, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(234, 179, 8, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      />
      
      {/* Wave at bottom */}
      <div className="wave-bg" />
    </div>
  )
}

// Header Component
function Header() {
  return (
    <motion.header 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="relative z-10 py-6 px-4"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <motion.div 
          className="flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
        >
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg glow-yellow">
            <Smartphone className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold gradient-text">WASession</h1>
            <p className="text-sm text-yellow-700">WhatsApp Session Generator</p>
          </div>
        </motion.div>
        
        <div className="flex items-center gap-4">
          <motion.a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-lg bg-yellow-100 hover:bg-yellow-200 transition-colors"
          >
            <Globe className="w-5 h-5 text-yellow-700" />
          </motion.a>
        </div>
      </div>
    </motion.header>
  )
}

// Feature Card Component
function FeatureCard({ icon: Icon, title, description, delay }: { 
  icon: React.ElementType, 
  title: string, 
  description: string,
  delay: number 
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -5, scale: 1.02 }}
      className="glass rounded-2xl p-6 card-hover"
    >
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center mb-4 shadow-lg">
        <Icon className="w-6 h-6 text-white" />
      </div>
      <h3 className="text-lg font-semibold text-yellow-900 mb-2">{title}</h3>
      <p className="text-sm text-yellow-700">{description}</p>
    </motion.div>
  )
}

// Connection Method Selector
function MethodSelector({ 
  selected, 
  onSelect 
}: { 
  selected: ConnectionMethod | null
  onSelect: (method: ConnectionMethod) => void 
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onSelect('qr')}
        className={cn(
          "relative p-6 rounded-2xl border-2 transition-all duration-300",
          selected === 'qr' 
            ? "border-yellow-500 bg-yellow-50 shadow-lg glow-yellow" 
            : "border-yellow-200 bg-white/50 hover:border-yellow-300 hover:bg-yellow-50/50"
        )}
      >
        <div className={cn(
          "w-16 h-16 rounded-xl flex items-center justify-center mb-4 mx-auto transition-all",
          selected === 'qr' 
            ? "bg-gradient-to-br from-yellow-400 to-amber-500" 
            : "bg-yellow-100"
        )}>
          <QrCode className={cn(
            "w-8 h-8",
            selected === 'qr' ? "text-white" : "text-yellow-600"
          )} />
        </div>
        <h3 className="text-lg font-semibold text-yellow-900 mb-2">QR Code</h3>
        <p className="text-sm text-yellow-700">Scan QR code with WhatsApp</p>
        {selected === 'qr' && (
          <motion.div
            layoutId="selection-indicator"
            className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
          >
            <Check className="w-4 h-4 text-white" />
          </motion.div>
        )}
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onSelect('pairing')}
        className={cn(
          "relative p-6 rounded-2xl border-2 transition-all duration-300",
          selected === 'pairing' 
            ? "border-yellow-500 bg-yellow-50 shadow-lg glow-yellow" 
            : "border-yellow-200 bg-white/50 hover:border-yellow-300 hover:bg-yellow-50/50"
        )}
      >
        <div className={cn(
          "w-16 h-16 rounded-xl flex items-center justify-center mb-4 mx-auto transition-all",
          selected === 'pairing' 
            ? "bg-gradient-to-br from-yellow-400 to-amber-500" 
            : "bg-yellow-100"
        )}>
          <Key className={cn(
            "w-8 h-8",
            selected === 'pairing' ? "text-white" : "text-yellow-600"
          )} />
        </div>
        <h3 className="text-lg font-semibold text-yellow-900 mb-2">Pairing Code</h3>
        <p className="text-sm text-yellow-700">Enter 8-digit pairing code</p>
        {selected === 'pairing' && (
          <motion.div
            layoutId="selection-indicator"
            className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
          >
            <Check className="w-4 h-4 text-white" />
          </motion.div>
        )}
      </motion.button>
    </div>
  )
}

// Phone Input Component
function PhoneInput({ 
  value, 
  onChange, 
  onSubmit 
}: { 
  value: string
  onChange: (value: string) => void
  onSubmit: () => void 
}) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="mt-6"
    >
      <label className="block text-sm font-medium text-yellow-800 mb-2">
        Enter your phone number
      </label>
      <div className="flex gap-3">
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-600 font-medium">
            +
          </span>
          <input
            type="tel"
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
            placeholder="1234567890"
            className="w-full pl-8 pr-4 py-3 rounded-xl border-2 border-yellow-200 bg-white/80 focus:border-yellow-500 focus:outline-none input-glow transition-all text-yellow-900 placeholder:text-yellow-400"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onSubmit}
          disabled={value.length < 10}
          className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-amber-500 text-white font-semibold rounded-xl shadow-lg btn-lift disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Connect
        </motion.button>
      </div>
      <p className="mt-2 text-xs text-yellow-600">
        Include country code (e.g., 1 for US, 44 for UK)
      </p>
    </motion.div>
  )
}

// QR Display Component
function QRDisplay({ qrCode }: { qrCode: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center"
    >
      <div className="qr-container mb-4">
        <QRCodeSVG 
          value={qrCode} 
          size={280}
          level="H"
          includeMargin={false}
          bgColor="#ffffff"
          fgColor="#000000"
        />
      </div>
      <div className="flex items-center gap-2 text-yellow-700">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Waiting for scan...</span>
      </div>
    </motion.div>
  )
}

// Pairing Code Display
function PairingCodeDisplay({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const success = await copyToClipboard(code)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center"
    >
      <div className="text-center mb-6">
        <p className="text-yellow-700 mb-4">Enter this code in WhatsApp</p>
        <div className="flex items-center gap-3">
          <div className="code-block text-3xl font-bold tracking-widest">
            {code}
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleCopy}
            className="p-3 rounded-xl bg-yellow-100 hover:bg-yellow-200 transition-colors"
          >
            {copied ? (
              <Check className="w-5 h-5 text-green-600" />
            ) : (
              <Copy className="w-5 h-5 text-yellow-600" />
            )}
          </motion.button>
        </div>
      </div>
      <div className="flex items-center gap-2 text-yellow-700">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Waiting for pairing...</span>
      </div>
    </motion.div>
  )
}

// Success Display
function SuccessDisplay({ 
  userInfo, 
  sessionKey, 
  onReset 
}: { 
  userInfo: { name: string; phone: string } | null
  sessionKey: string
  onReset: () => void 
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const success = await copyToClipboard(sessionKey)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-500 flex items-center justify-center mx-auto mb-6 shadow-lg"
      >
        <Check className="w-10 h-10 text-white" />
      </motion.div>

      <h3 className="text-2xl font-bold text-yellow-900 mb-2">
        Connected Successfully!
      </h3>
      
      {userInfo && (
        <div className="mb-6">
          <p className="text-yellow-700">Welcome, <span className="font-semibold">{userInfo.name}</span></p>
          <p className="text-sm text-yellow-600">+{userInfo.phone}</p>
        </div>
      )}

      <div className="glass-dark rounded-2xl p-6 mb-6">
        <p className="text-yellow-200 text-sm mb-3">Your Session Key</p>
        <div className="flex items-center justify-center gap-3">
          <code className="text-xl font-mono text-yellow-300 tracking-wider">
            {sessionKey}
          </code>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleCopy}
            className="p-2 rounded-lg bg-yellow-500/20 hover:bg-yellow-500/30 transition-colors"
          >
            {copied ? (
              <Check className="w-5 h-5 text-green-400" />
            ) : (
              <Copy className="w-5 h-5 text-yellow-300" />
            )}
          </motion.button>
        </div>
        <p className="text-yellow-400/60 text-xs mt-3">
          This key has also been sent to your WhatsApp
        </p>
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onReset}
        className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-amber-500 text-white font-semibold rounded-xl shadow-lg btn-lift flex items-center gap-2 mx-auto"
      >
        <RefreshCw className="w-5 h-5" />
        Generate New Session
      </motion.button>
    </motion.div>
  )
}

// Status Indicator
function StatusIndicator({ status }: { status: string }) {
  const getStatusConfig = () => {
    switch (status) {
      case 'connecting':
        return { color: 'bg-yellow-400', text: 'Connecting...', icon: Loader2 }
      case 'qr_ready':
      case 'pairing_code_ready':
        return { color: 'bg-amber-400', text: 'Waiting for authentication', icon: Wifi }
      case 'connected':
        return { color: 'bg-green-500', text: 'Connected', icon: Check }
      case 'reconnecting':
        return { color: 'bg-orange-400', text: 'Reconnecting...', icon: RefreshCw }
      case 'error':
        return { color: 'bg-red-500', text: 'Error occurred', icon: AlertCircle }
      default:
        return { color: 'bg-gray-400', text: 'Idle', icon: Power }
    }
  }

  const config = getStatusConfig()
  const Icon = config.icon

  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-full glass">
      <span className={cn("w-3 h-3 rounded-full status-pulse", config.color)} />
      <Icon className={cn("w-4 h-4", status === 'connecting' && 'animate-spin')} />
      <span className="text-sm font-medium text-yellow-800">{config.text}</span>
    </div>
  )
}

// Main App Component
function App() {
  const [selectedMethod, setSelectedMethod] = useState<ConnectionMethod | null>(null)
  const [phoneNumber, setPhoneNumber] = useState('')
  
  const { 
    isConnected, 
    sessionData, 
    qrCode, 
    pairingCode, 
    error,
    initSession, 
    resetSession 
  } = useSocket()

  const handleStart = () => {
    if (selectedMethod) {
      initSession(selectedMethod === 'pairing' ? phoneNumber : null, selectedMethod)
    }
  }

  const showStartButton = selectedMethod && 
    (selectedMethod === 'qr' || (selectedMethod === 'pairing' && phoneNumber.length >= 10)) &&
    sessionData.status === 'idle'

  return (
    <div className="min-h-screen relative overflow-hidden">
      <AnimatedBackground />
      
      <div className="relative z-10">
        <Header />
        
        <main className="px-4 pb-12">
          <div className="max-w-4xl mx-auto">
            {/* Hero Section */}
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6"
              >
                <Zap className="w-4 h-4 text-yellow-600" />
                <span className="text-sm font-medium text-yellow-800">
                  Fast & Secure Session Generation
                </span>
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold text-yellow-900 mb-4">
                Generate WhatsApp
                <span className="gradient-text"> Session Keys</span>
              </h2>
              <p className="text-lg text-yellow-700 max-w-2xl mx-auto">
                Connect your WhatsApp account and instantly receive a secure session key. 
                Choose between QR code scanning or pairing code entry.
              </p>
            </motion.section>

            {/* Connection Status */}
            {sessionData.status !== 'idle' && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center mb-6"
              >
                <StatusIndicator status={sessionData.status} />
              </motion.div>
            )}

            {/* Main Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass rounded-3xl p-6 md:p-8 mb-12"
            >
              <AnimatePresence mode="wait">
                {sessionData.status === 'idle' ? (
                  <motion.div
                    key="selector"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <h3 className="text-xl font-semibold text-yellow-900 mb-6 text-center">
                      Choose Connection Method
                    </h3>
                    
                    <MethodSelector 
                      selected={selectedMethod} 
                      onSelect={setSelectedMethod} 
                    />

                    <AnimatePresence>
                      {selectedMethod === 'pairing' && (
                        <PhoneInput
                          value={phoneNumber}
                          onChange={setPhoneNumber}
                          onSubmit={handleStart}
                        />
                      )}
                    </AnimatePresence>

                    <AnimatePresence>
                      {showStartButton && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          className="mt-6 text-center"
                        >
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleStart}
                            className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-amber-500 text-white font-bold text-lg rounded-xl shadow-xl btn-lift"
                          >
                            Start Connection
                          </motion.button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ) : sessionData.status === 'connected' && sessionData.sessionKey ? (
                  <SuccessDisplay
                    userInfo={sessionData.userInfo}
                    sessionKey={sessionData.sessionKey}
                    onReset={resetSession}
                  />
                ) : (
                  <motion.div
                    key="connecting"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="py-8"
                  >
                    {qrCode && <QRDisplay qrCode={qrCode} />}
                    {pairingCode && <PairingCodeDisplay code={pairingCode} />}
                    {!qrCode && !pairingCode && (
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
                          <Loader2 className="w-8 h-8 text-yellow-600 animate-spin" />
                        </div>
                        <p className="text-yellow-700">Initializing connection...</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error Display */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <p className="text-red-700">{error}</p>
                </motion.div>
              )}
            </motion.div>

            {/* Features Grid */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FeatureCard
                icon={Shield}
                title="Secure"
                description="End-to-end encryption keeps your session safe"
                delay={0.4}
              />
              <FeatureCard
                icon={Zap}
                title="Instant"
                description="Get your session key in seconds"
                delay={0.5}
              />
              <FeatureCard
                icon={MessageCircle}
                title="Auto-Delivery"
                description="Key sent directly to your WhatsApp"
                delay={0.6}
              />
            </section>

            {/* Footer */}
            <motion.footer
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-12 text-center"
            >
              <div className="flex items-center justify-center gap-2 text-yellow-600 mb-4">
                <div className="connection-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="text-sm">
                  {isConnected ? 'Server Connected' : 'Connecting to server...'}
                </span>
              </div>
              <p className="text-sm text-yellow-600">
                Built with ❤️ using Baileys & Socket.IO
              </p>
            </motion.footer>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
