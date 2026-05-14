'use client'

import { useState, useEffect } from 'react'

// Default voices with working voice_ids
const DEFAULT_VOICES = [
  { voice_id: 'pFZP5JQG7Nr', name: 'Sarah (Female)', lang: 'English' },
  { voice_id: 'TX3LPHbI2O', name: 'James (Male)', lang: 'English' },
  { voice_id: 'FGY2WhTYpP4', name: 'Emma (Female)', lang: 'English' },
  { voice_id: 'iks2AFxMS5Rd', name: 'Michael (Male)', lang: 'English' },
]

// Models
const MODELS = [
  { id: 'eleven_turbo_v2', name: 'Turbo v2 (Fast)', desc: 'Quick generation' },
  { id: 'eleven_multilingual_v2', name: 'Multilingual v2', desc: '30+ languages' },
  { id: 'eleven_monolingual_v1', name: 'Monolingual v1', desc: 'Best for English' },
]

export default function Home() {
  const [apiKey, setApiKey] = useState('')
  const [voices, setVoices] = useState(DEFAULT_VOICES)
  const [selectedVoice, setSelectedVoice] = useState(DEFAULT_VOICES[0].voice_id)
  const [text, setText] = useState('')
  const [model, setModel] = useState('eleven_turbo_v2')
  const [stability, setStability] = useState(0.5)
  const [similarityBoost, setSimilarityBoost] = useState(0.75)
  const [loading, setLoading] = useState(false)
  const [audioUrl, setAudioUrl] = useState(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [stats, setStats] = useState({ chars: 0, requests: 0 })
  const [activeTab, setActiveTab] = useState('synthesize')
  const [voicesLoading, setVoicesLoading] = useState(false)
  
  // Load API key from localStorage
  useEffect(() => {
    const savedKey = localStorage.getItem('elevenlabs_api_key')
    if (savedKey) {
      setApiKey(savedKey)
      fetchVoices(savedKey)
    }
  }, [])
  
  // Save API key
  const saveApiKey = async () => {
    if (!apiKey.trim()) {
      setError('Please enter a valid API key')
      return
    }
    localStorage.setItem('elevenlabs_api_key', apiKey.trim())
    setError('')
    await fetchVoices(apiKey.trim())
  }
  
  // Fetch voices from API
  const fetchVoices = async (key) => {
    setVoicesLoading(true)
    try {
      const res = await fetch('https://api.elevenlabs.io/v1/voices', {
        headers: { 'xi-api-key': key }
      })
      
      if (!res.ok) {
        if (res.status === 401) {
          throw new Error('Invalid API key - please check your ElevenLabs API key')
        }
        throw new Error('Failed to fetch voices')
      }
      
      const data = await res.json()
      if (data.voices && data.voices.length > 0) {
        setVoices(data.voices)
        setSelectedVoice(data.voices[0].voice_id)
        setStatus('✓ Connected to ElevenLabs!')
      } else {
        setVoices(DEFAULT_VOICES)
        setSelectedVoice(DEFAULT_VOICES[0].voice_id)
      }
    } catch (err) {
      console.error('Fetch voices error:', err)
      // Fallback to default voices but show warning
      setVoices(DEFAULT_VOICES)
      setSelectedVoice(DEFAULT_VOICES[0].voice_id)
      setError(err.message)
    } finally {
      setVoicesLoading(false)
    }
  }
  
  // Synthesize speech
  const synthesize = async () => {
    if (!apiKey) {
      setError('Please enter your ElevenLabs API key first')
      return
    }
    if (!text.trim()) {
      setError('Please enter text to synthesize')
      return
    }
    if (!selectedVoice) {
      setError('Please select a voice')
      return
    }
    
    setLoading(true)
    setError('')
    setAudioUrl(null)
    
    try {
      console.log('Synthesizing with:', { voice_id: selectedVoice, model })
      
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${selectedVoice}`, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg'
        },
        body: JSON.stringify({
          text: text,
          model_id: model,
          voice_settings: {
            stability: stability,
            similarity_boost: similarityBoost
          }
        })
      })
      
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        console.error('TTS Error response:', errData)
        throw new Error(errData.detail?.message || `HTTP ${res.status}: ${res.statusText}`)
      }
      
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      setAudioUrl(url)
      
      setStats(prev => ({
        chars: prev.chars + text.length,
        requests: prev.requests + 1
      }))
      
      setStatus('✓ Speech generated successfully!')
    } catch (err) {
      console.error('Synthesize error:', err)
      setError(err.message || 'Failed to generate speech')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <div className="logo-icon">🎙</div>
              <span>VoiceAI</span>
            </div>
            {apiKey && !error && <div className="status-badge success"><span>●</span> API Connected</div>}
            {error && <div className="status-badge error"><span>●</span> Check API Key</div>}
          </div>
        </div>
      </header>
      
      <main className="container">
        {/* Stats */}
        <div className="stats-grid" style={{ marginTop: 32 }}>
          <div className="stat-card">
            <div className="stat-value">{stats.chars.toLocaleString()}</div>
            <div className="stat-label">Characters Used</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.requests}</div>
            <div className="stat-label">Requests Made</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{voices.length}</div>
            <div className="stat-label">Available Voices</div>
          </div>
        </div>
        
        <div className="main-grid">
          {/* Sidebar */}
          <div className="sidebar">
            {/* API Key Section */}
            <div className="sidebar-section">
              <div className="sidebar-title">API Configuration</div>
              
              {error && <div className="alert alert-error">⚠ {error}</div>}
              {status && !error && <div className="alert alert-success">{status}</div>}
              
              <div className="form-group">
                <label className="form-label">ElevenLabs API Key</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="sk_xxxxxxxxxxxxxx"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
              </div>
              
              <button className="btn btn-primary" onClick={saveApiKey} disabled={voicesLoading}>
                {voicesLoading ? <><span className="spinner"></span> Connecting...</> : 'Save & Connect'}
              </button>
              
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 12 }}>
                Get free API key from{' '}
                <a href="https://elevenlabs.io" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-light)' }}>
                  elevenlabs.io
                </a>
              </p>
            </div>
            
            {/* Voice Selection */}
            <div className="sidebar-section">
              <div className="sidebar-title">Select Voice</div>
              
              <div className="form-group">
                <label className="form-label">Voice</label>
                <select 
                  className="form-select"
                  value={selectedVoice || ''}
                  onChange={(e) => {
                    setSelectedVoice(e.target.value)
                    console.log('Voice selected:', e.target.value)
                  }}
                >
                  {voices.map((v) => (
                    <option key={v.voice_id} value={v.voice_id}>
                      {v.name || v.voice_id}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Model</label>
                <select 
                  className="form-select"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  {MODELS.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
            </div>
            
            {/* Voice Settings */}
            <div className="sidebar-section">
              <div className="sidebar-title">Voice Settings</div>
              
              <div className="range-container">
                <div className="range-header">
                  <span className="range-label">Stability</span>
                  <span className="range-value">{Math.round(stability * 100)}%</span>
                </div>
                <input
                  type="range"
                  className="range-input"
                  min="0"
                  max="1"
                  step="0.01"
                  value={stability}
                  onChange={(e) => setStability(parseFloat(e.target.value))}
                />
              </div>
              
              <div className="range-container">
                <div className="range-header">
                  <span className="range-label">Similarity Boost</span>
                  <span className="range-value">{Math.round(similarityBoost * 100)}%</span>
                </div>
                <input
                  type="range"
                  className="range-input"
                  min="0"
                  max="1"
                  step="0.01"
                  value={similarityBoost}
                  onChange={(e) => setSimilarityBoost(parseFloat(e.target.value))}
                />
              </div>
            </div>
          </div>
          
          {/* Main Content */}
          <div>
            <div className="tabs">
              <button 
                className={`tab ${activeTab === 'synthesize' ? 'active' : ''}`}
                onClick={() => setActiveTab('synthesize')}
              >
                Synthesize
              </button>
              <button 
                className={`tab ${activeTab === 'voices' ? 'active' : ''}`}
                onClick={() => setActiveTab('voices')}
              >
                Browse Voices
              </button>
            </div>
            
            {activeTab === 'synthesize' && (
              <div className="card">
                <div className="form-group">
                  <label className="form-label">Enter Text to Synthesize</label>
                  <textarea
                    className="form-input form-textarea"
                    placeholder="Type or paste your text here..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                </div>
                
                <div style={{ display: 'flex', gap: 12 }}>
                  <button 
                    className="btn btn-primary" 
                    onClick={synthesize}
                    disabled={loading || !apiKey || !text.trim() || !selectedVoice}
                    style={{ flex: 1 }}
                  >
                    {loading ? (
                      <><span className="spinner"></span> Generating...</>
                    ) : (
                      '🎙 Synthesize Speech'
                    )}
                  </button>
                  
                  <button 
                    className="btn btn-secondary"
                    onClick={() => { setText(''); setAudioUrl(null); setError(''); setStatus(''); }}
                  >
                    Clear
                  </button>
                </div>
                
                {/* Audio Player */}
                {audioUrl && (
                  <div className="audio-player">
                    <div className="audio-header">
                      <span className="audio-title">Generated Audio</span>
                    </div>
                    <div className="audio-wave">
                      {[...Array(12)].map((_, i) => (
                        <div key={i} className="audio-bar" style={{ animationDelay: `${i * 0.1}s` }}></div>
                      ))}
                    </div>
                    <div className="audio-controls">
                      <button className="audio-btn" onClick={() => document.getElementById('audio-player')?.play()}>
                        ▶
                      </button>
                      <div className="audio-progress">
                        <div className="audio-progress-bar"></div>
                      </div>
                    </div>
                    <audio id="audio-player" src={audioUrl} style={{ display: 'none' }} />
                    <a 
                      href={audioUrl} 
                      download="speech.mp3"
                      className="btn btn-secondary"
                      style={{ marginTop: 16, width: '100%', textAlign: 'center' }}
                    >
                      ⬇ Download MP3
                    </a>
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'voices' && (
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 16 }}>
                  Available Voices ({voices.length})
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                  {voices.map((v) => (
                    <div 
                      key={v.voice_id}
                      className={`voice-card ${selectedVoice === v.voice_id ? 'active' : ''}`}
                      onClick={() => setSelectedVoice(v.voice_id)}
                    >
                      <div className="voice-name">{v.name || 'Unnamed'}</div>
                      <div className="voice-lang">
                        {v.labels?.language || v.lang || 'English'}
                        {v.labels?.gender && ` • ${v.labels.gender}`}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: 4, fontFamily: 'monospace' }}>
                        ID: {v.voice_id?.substring(0, 15)}...
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
