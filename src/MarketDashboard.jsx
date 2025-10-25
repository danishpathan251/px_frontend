import React, { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { 
  Activity, 
  Signal, 
  Wifi, 
  WifiOff, 
  LogIn, 
  LogOut, 
  Play, 
  Square,
  RefreshCw,
  Trash2
} from 'lucide-react'

const Dashboard = () => {
  const location = useLocation()
  const navigate = useNavigate()
  
  const [connectionStatus, setConnectionStatus] = useState('disconnected')
  const [marketData, setMarketData] = useState([])
  const [subscriptions, setSubscriptions] = useState(new Set())
  const [instrumentInput, setInstrumentInput] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [clientId, setClientId] = useState('')
  
  const ws = useRef(null)

  // Check for token in URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search)
    const token = urlParams.get('token')
    if (token) {
      setAccessToken(token)
      // Clean URL
    }
  }, [location, navigate])

  // WebSocket connection
  useEffect(() => {
    connectWebSocket()
    
    return () => {
      if (ws.current) {
        ws.current.close()
      }
    }
  }, [])

  const connectWebSocket = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//localhost:4000`
    
    ws.current = new WebSocket(wsUrl)
    
    ws.current.onopen = () => {
      setConnectionStatus('connected')
      console.log('✅ Connected to WebSocket server')
      
      // Authenticate if we have a token
      if (accessToken) {
        authenticate(accessToken)
      }
    }
    
    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        handleWebSocketMessage(data)
      } catch (error) {
        console.error('Error parsing WebSocket message:', error)
      }
    }
    
    ws.current.onclose = () => {
      setConnectionStatus('disconnected')
      console.log('❌ Disconnected from WebSocket server')
      
      // Attempt reconnect after 3 seconds
      setTimeout(() => {
        if (connectionStatus === 'disconnected') {
          connectWebSocket()
        }
      }, 3000)
    }
    
    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error)
      setConnectionStatus('error')
    }
  }

  const handleWebSocketMessage = (data) => {
    switch (data.type) {
      case 'connection_established':
        setClientId(data.clientId)
        break
      
      case 'authenticated':
        setConnectionStatus('authenticated')
        break
      
      case 'market_data':
        setMarketData(prev => [{
          ...data.data,
          timestamp: new Date().toLocaleTimeString()
        }, ...prev.slice(0, 49)]) // Keep last 50 items
        break
      
      case 'subscribed':
        if (data.instruments) {
          setSubscriptions(prev => new Set([...prev, ...data.instruments]))
        }
        break
      
      case 'unsubscribed':
        if (data.instruments) {
          setSubscriptions(prev => {
            const newSubs = new Set(prev)
            data.instruments.forEach(instr => newSubs.delete(instr))
            return newSubs
          })
        }
        break
      
      case 'error':
      case 'auth_error':
        console.error('WebSocket error:', data)
        alert(`Error: ${data.message}`)
        break
      
      default:
        console.log('Unknown message type:', data.type)
    }
  }

  const sendWebSocketMessage = (message) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message))
    } else {
      console.error('WebSocket not connected')
    }
  }

  const authenticate = (token) => {
    setAccessToken(token)
    sendWebSocketMessage({
      type: 'authenticate',
      accessToken: token
    })
  }

  const subscribe = (instruments) => {
    const instrumentArray = instruments.split(',').map(instr => instr.trim()).filter(instr => instr)
    sendWebSocketMessage({
      type: 'subscribe',
      instruments: instrumentArray,
      mode: 'full'
    })
    setInstrumentInput('')
  }

  const unsubscribe = (instruments) => {
    const instrumentArray = instruments.split(',').map(instr => instr.trim()).filter(instr => instr)
    sendWebSocketMessage({
      type: 'unsubscribe',
      instruments: instrumentArray
    })
    setInstrumentInput('')
  }

  const startOAuth = () => {
    window.location.href = 'http://localhost:3001/login'
  }

  const clearData = () => {
    setMarketData([])
  }

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'bg-yellow-500'
      case 'authenticated': return 'bg-green-500'
      case 'disconnected': return 'bg-red-500'
      case 'error': return 'bg-red-700'
      default: return 'bg-gray-500'
    }
  }

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Connected'
      case 'authenticated': return 'Authenticated'
      case 'disconnected': return 'Disconnected'
      case 'error': return 'Error'
      default: return 'Unknown'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Activity className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Upstox Market Data</h1>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
                  <span>{getStatusText()}</span>
                  {clientId && <span>• {clientId.substring(0, 8)}...</span>}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {!accessToken ? (
                <button
                  onClick={startOAuth}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Login with Upstox</span>
                </button>
              ) : (
                <button
                  onClick={() => setAccessToken('')}
                  className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Controls */}
          <div className="lg:col-span-1 space-y-6">
            {/* Authentication Panel */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Wifi className="h-5 w-5" />
                <span>Connection</span>
              </h2>
              
              {!accessToken ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Authenticate with Upstox to start receiving real-time market data.
                  </p>
                  <button
                    onClick={startOAuth}
                    className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Login with Upstox</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 text-sm text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Authenticated with Upstox</span>
                  </div>
                  <div className="text-xs text-gray-500 break-all">
                    Token: {accessToken.substring(0, 20)}...
                  </div>
                </div>
              )}
            </div>

            {/* Subscription Panel */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Signal className="h-5 w-5" />
                <span>Market Data Subscriptions</span>
              </h2>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Instrument Keys
                  </label>
                  <input
                    type="text"
                    value={instrumentInput}
                    onChange={(e) => setInstrumentInput(e.target.value)}
                    placeholder="e.g., NSE_INDEX|Nifty Bank, NSE_EQ|RELIANCE"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onKeyPress={(e) => e.key === 'Enter' && subscribe(instrumentInput)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Separate multiple instruments with commas
                  </p>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => subscribe(instrumentInput)}
                    disabled={!instrumentInput.trim() || !accessToken}
                    className="flex-1 flex items-center justify-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    <Play className="h-4 w-4" />
                    <span>Subscribe</span>
                  </button>
                  
                  <button
                    onClick={() => unsubscribe(instrumentInput)}
                    disabled={!instrumentInput.trim() || !accessToken}
                    className="flex-1 flex items-center justify-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    <Square className="h-4 w-4" />
                    <span>Unsubscribe</span>
                  </button>
                </div>
              </div>

              {/* Active Subscriptions */}
              {subscriptions.size > 0 && (
                <div className="mt-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Active Subscriptions</h3>
                  <div className="space-y-1 max-h-32 overflow-y-auto custom-scrollbar">
                    {Array.from(subscriptions).map((instrument, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between text-sm bg-gray-50 px-3 py-2 rounded"
                      >
                        <span className="font-mono">{instrument}</span>
                        <button
                          onClick={() => unsubscribe(instrument)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => subscribe('NSE_INDEX|Nifty 50')}
                  disabled={!accessToken}
                  className="px-3 py-2 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:bg-gray-100 disabled:text-gray-400 transition-colors"
                >
                  Nifty 50
                </button>
                <button
                  onClick={() => subscribe('NSE_INDEX|Nifty Bank')}
                  disabled={!accessToken}
                  className="px-3 py-2 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200 disabled:bg-gray-100 disabled:text-gray-400 transition-colors"
                >
                  Bank Nifty
                </button>
                <button
                  onClick={() => subscribe('NSE_EQ|RELIANCE')}
                  disabled={!accessToken}
                  className="px-3 py-2 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200 disabled:bg-gray-100 disabled:text-gray-400 transition-colors"
                >
                  RELIANCE
                </button>
                <button
                  onClick={() => subscribe('NSE_EQ|TCS')}
                  disabled={!accessToken}
                  className="px-3 py-2 text-sm bg-orange-100 text-orange-700 rounded hover:bg-orange-200 disabled:bg-gray-100 disabled:text-gray-400 transition-colors"
                >
                  TCS
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Market Data */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border h-full flex flex-col">
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Real-time Market Data</h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={clearData}
                    className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Clear</span>
                  </button>
                  <span className="text-sm text-gray-500">
                    {marketData.length} events
                  </span>
                </div>
              </div>
              
              <div className="flex-1 overflow-hidden">
                {marketData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <Signal className="h-12 w-12 mb-4" />
                    <p className="text-lg">No market data received yet</p>
                    <p className="text-sm">Subscribe to instruments to see real-time data</p>
                  </div>
                ) : (
                  <div className="h-96 overflow-y-auto custom-scrollbar p-4 space-y-3">
                    {marketData.map((data, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 rounded-lg p-4 border"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-mono text-gray-500">{data.timestamp}</span>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {Object.keys(data.feeds || {})[0] || 'Unknown'}
                          </span>
                        </div>
                        <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                          {JSON.stringify(data, null, 2)}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard