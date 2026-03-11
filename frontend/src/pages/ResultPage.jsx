import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, Target, AlertCircle, RefreshCcw, CheckCircle2, XCircle } from 'lucide-react';

const ResultPage = ({ result }) => {
  const navigate = useNavigate();

  if (!result) {
    navigate('/');
    return null;
  }

  const getLevelColor = (level) => {
    switch (level) {
      case 'Expert': return '#10b981';
      case 'Advanced': return '#10b981';
      case 'Intermediate': return '#f59e0b';
      default: return '#ef4444'; // Beginner
    }
  };

  return (
    <div className="app-container">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card"
        style={{ textAlign: 'center' }}
      >
        <div style={{ marginBottom: '2rem' }}>
          <Award size={80} color={getLevelColor(result.level)} style={{ marginBottom: '1rem' }} />
          <h1 style={{ fontSize: '3rem' }}>{result.percentage.toFixed(0)}%</h1>
          <p className={`badge badge-${result.level.toLowerCase()}`} style={{ fontSize: '1.2rem', padding: '0.6rem 2rem' }}>
            {result.level} Level
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '3rem' }}>
          <div className="glass-card" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)' }}>
            <Target size={24} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Score</h3>
            <p style={{ fontSize: '1.5rem' }}>{result.score.toFixed(1)} / {result.detailedFeedback.length}</p>
          </div>
          <div className="glass-card" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)' }}>
            <AlertCircle size={24} color="var(--warning)" style={{ marginBottom: '0.5rem' }} />
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Weak Areas</h3>
            <p style={{ fontSize: '1.1rem' }}>{result.weakAreas.length > 0 ? result.weakAreas.length : 'None detected'}</p>
          </div>
        </div>

        {result.weakAreas.length > 0 && (
          <div style={{ textAlign: 'left', marginBottom: '3rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Identified Weak Topics:</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
              {result.weakAreas.map(topic => (
                <span key={topic} className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  {topic}
                </span>
              ))}
            </div>
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              We recommend reviewing these topics to improve your overall skill level.
            </p>
          </div>
        )}

        <div style={{ textAlign: 'left', marginBottom: '3rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Detailed Analysis</h3>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {result.detailedFeedback.map((item, idx) => (
              <div 
                key={idx} 
                className="glass-card" 
                style={{ 
                  padding: '1.2rem', 
                  background: 'rgba(255,255,255,0.02)', 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: '1rem',
                  borderLeft: `4px solid ${item.isCorrect ? 'var(--success)' : 'var(--error)'}`
                }}
              >
                {item.isCorrect ? <CheckCircle2 color="var(--success)" size={24} /> : <XCircle color="var(--error)" size={24} />}
                <div>
                  <p style={{ fontWeight: '500', marginBottom: '0.3rem' }}>Question {idx + 1}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{item.feedback}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button 
          className="btn btn-primary" 
          onClick={() => navigate('/')}
          style={{ width: '100%', maxWidth: '300px' }}
        >
          <RefreshCcw size={20} /> Retake Assessment
        </button>
      </motion.div>
    </div>
  );
};

export default ResultPage;
