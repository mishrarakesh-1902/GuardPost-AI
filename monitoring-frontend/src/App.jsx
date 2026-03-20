import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Flag as FlagIcon, List, Zap, ShieldAlert, CheckCircle, XCircle, ChevronRight, Sliders } from 'lucide-react';

const API_BASE = 'http://localhost:8000/api';

function App() {
  const [activeTab, setActiveTab] = useState('flags');
  const [scanStatus, setScanStatus] = useState(null);

  const tabs = [
    { id: 'flags', label: 'Monitor Flags', icon: FlagIcon },
    { id: 'keywords', label: 'Keywords', icon: List },
    { id: 'scan', label: 'Scan Service', icon: Zap },
  ];

  return (
    <div className="container">
      <header>
        <div className="logo">GuardPost AI</div>
        <div className="nav-tabs">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <tab.icon size={18} />
                {tab.label}
              </div>
            </div>
          ))}
        </div>
      </header>

      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'flags' && <FlagsView />}
            {activeTab === 'keywords' && <KeywordsView />}
            {activeTab === 'scan' && <ScanView setScanStatus={setScanStatus} />}
          </motion.div>
        </AnimatePresence>

        <TestimonialsSection />
      </main>

      <footer style={{ marginTop: '80px', padding: '40px 0', borderTop: '1px solid var(--glass-border)', textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>&copy; 2026 GuardPost AI - Content Monitoring System</p>
      </footer>
    </div>
  );
}

function TestimonialsSection() {
  const testimonials = [
    {
      text: "GuardPost AI has completely transformed how we handle content moderation. The suppression logic is a game-changer for our team's productivity.",
      author: "Sarah J.",
      role: "Lead Content Moderator at TechFlow",
      icon: "👩‍💻"
    },
    {
      text: "The scoring system is incredibly precise. We can now prioritize high-risk matches instantly instead of digging through thousands of logs manually.",
      author: "Marcus K.",
      role: "Security Analyst, DataGuard Inc.",
      icon: "🔍"
    },
    {
      text: "A beautiful tool that actually works. The interface is clean, fast, and the real-time scanning provides the peace of mind our brand needs.",
      author: "Elena R.",
      role: "Brand Manager, Global Media",
      icon: "✨"
    }
  ];

  return (
    <div className="testimonials-section">
      <h2 style={{ textAlign: 'center', marginBottom: '8px' }}>Trusted by Intelligence Teams</h2>
      <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '40px' }}>Real feedback from professionals using GuardPost AI every day.</p>
      
      <div className="testimonials-grid">
        {testimonials.map((t, i) => (
          <motion.div 
            key={i}
            className="glass testimonial-card"
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
          >
            <p className="testimonial-content">"{t.text}"</p>
            <div className="testimonial-author">
              <div style={{ fontSize: '24px' }}>{t.icon}</div>
              <div className="author-info">
                <h4>{t.author}</h4>
                <p>{t.role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function FlagsView() {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFlags();
  }, []);

  const fetchFlags = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/flags/`);
      setFlags(response.data);
    } catch (error) {
      console.error('Error fetching flags:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`${API_BASE}/flags/${id}/`, { status });
      fetchFlags();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  if (loading) return <div>Loading monitor data...</div>;

  return (
    <div className="glass" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Detected Flags</h2>
        <button className="btn btn-primary" onClick={fetchFlags}>Refresh</button>
      </div>
      
      {flags.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          No flags detected yet. Run a scan to begin monitoring.
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Keyword</th>
              <th>Content Item</th>
              <th>Score</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {flags.map((flag) => (
              <tr key={flag.id}>
                <td><strong>{flag.keyword_name}</strong></td>
                <td>{flag.content_item_title}</td>
                <td><span className="score-badge">{flag.score}</span></td>
                <td>
                  <span className={`status-badge status-${flag.status}`}>
                    {flag.status.toUpperCase()}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      className="btn" 
                      style={{ padding: '6px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}
                      onClick={() => updateStatus(flag.id, 'relevant')}
                      title="Mark Relevant"
                    >
                      <CheckCircle size={18} />
                    </button>
                    <button 
                      className="btn" 
                      style={{ padding: '6px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}
                      onClick={() => updateStatus(flag.id, 'irrelevant')}
                      title="Mark Irrelevant"
                    >
                      <XCircle size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function KeywordsView() {
  const [keywords, setKeywords] = useState([]);
  const [newKeyword, setNewKeyword] = useState('');

  useEffect(() => {
    fetchKeywords();
  }, []);

  const fetchKeywords = async () => {
    try {
      const response = await axios.get(`${API_BASE}/keywords/`);
      setKeywords(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const addKeyword = async (e) => {
    e.preventDefault();
    if (!newKeyword) return;
    try {
      await axios.post(`${API_BASE}/keywords/`, { name: newKeyword });
      setNewKeyword('');
      fetchKeywords();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="glass" style={{ padding: '24px' }}>
      <h2>Manage Keywords</h2>
      <form onSubmit={addKeyword} style={{ display: 'flex', gap: '12px', margin: '20px 0' }}>
        <input 
          type="text" 
          className="glass" 
          placeholder="Enter keyword or phrase..." 
          style={{ flex: 1, padding: '12px', color: 'white' }}
          value={newKeyword}
          onChange={(e) => setNewKeyword(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">Add Keyword</button>
      </form>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
        {keywords.map((kw) => (
          <div key={kw.id} className="glass" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{kw.name}</span>
            <ChevronRight size={16} color="var(--text-muted)" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ScanView({ setScanStatus }) {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);

  const startScan = async () => {
    setScanning(true);
    setResult(null);
    try {
      const response = await axios.post(`${API_BASE}/scan/`);
      setResult(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="glass" style={{ padding: '40px', textAlign: 'center' }}>
      <Zap size={48} color={scanning ? 'var(--warning)' : 'var(--primary)'} style={{ marginBottom: '20px' }} />
      <h2>Content Scan Intelligence</h2>
      <p style={{ color: 'var(--text-muted)', margin: '12px 0 30px' }}>
        Trigger an automated scan of external data sources to detect potential matches based on your active keyword list.
      </p>
      
      <button 
        className="btn btn-primary" 
        style={{ padding: '16px 32px', fontSize: '1.1rem', margin: '0 auto' }}
        onClick={startScan}
        disabled={scanning}
      >
        {scanning ? 'Analyzing Content...' : 'Run Intelligence Scan'}
      </button>

      {result && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ marginTop: '30px', padding: '20px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.2)' }}
        >
          <h3 style={{ color: '#10b981' }}>Scan Successful</h3>
          <p>Detected {result.flags_found} matching items.</p>
        </motion.div>
      )}
    </div>
  );
}

export default App;
