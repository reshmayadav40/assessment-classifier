import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BrainCircuit, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createTest } from '../services/api';

const TOPIC_CATEGORIES = {
  "Frontend": ["HTML", "CSS", "JavaScript", "React", "Vue", "Next.js", "Tailwind CSS", "DOM Manipulation"],
  "Backend": ["Node.js", "Express", "MongoDB", "Python", "Django", "PostgreSQL", "REST API", "GraphQL"],
  "Core CS": ["Data Structures", "Algorithms", "Big O Notation", "Recursion", "Sorting Algorithms", "OOP Concepts"],
  "Advanced JS": ["Closures", "Promises", "Async/Await", "Event Loop", "Prototypes", "Scopes"]
};

const TopicSelectionPage = ({ setTestId, setUserId }) => {
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const toggleTopic = (topic) => {
    if (!topic) return;
    const normalizedTopic = topic.trim();
    if (selectedTopics.includes(normalizedTopic)) {
      setSelectedTopics(selectedTopics.filter(t => t !== normalizedTopic));
    } else {
      setSelectedTopics([...selectedTopics, normalizedTopic]);
    }
  };

  const handleStartTest = async () => {
    if (selectedTopics.length === 0) return;
    
    setLoading(true);
    try {
      const userId = `user_${Math.random().toString(36).substr(2, 9)}`;
      setUserId(userId);
      const data = await createTest(userId, selectedTopics);
      setTestId(data.testId);
      navigate('/test');
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || 'Failed to generate test. Please try again.';
      alert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
      >
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <BrainCircuit size={64} color="var(--primary)" style={{ marginBottom: '1.5rem' }} />
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>AI Skill Classifier</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
            Type any topic (e.g., "Java", "SQL", "Cloud") or select from popular ones below.
          </p>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
              <input 
                type="text" 
                placeholder="Enter any programming topic..." 
                style={{ paddingLeft: '3rem' }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if(e.key === 'Enter' && searchTerm) {
                    toggleTopic(searchTerm);
                    setSearchTerm('');
                  }
                }}
              />
            </div>
            <button 
              className="btn btn-primary" 
              style={{ width: 'auto', padding: '0 1.5rem' }}
              onClick={() => {
                if (searchTerm) {
                  toggleTopic(searchTerm);
                  setSearchTerm('');
                }
              }}
            >
              Add
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', minHeight: '40px', marginBottom: '2rem' }}>
            <AnimatePresence>
              {selectedTopics.map(topic => (
                <motion.span 
                  key={topic}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="badge"
                  style={{ background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}
                  onClick={() => toggleTopic(topic)}
                >
                  {topic} <X size={14} />
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          {Object.entries(TOPIC_CATEGORIES).map(([category, topics]) => (
            <div key={category} style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '0.8rem', fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{category}</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                {topics.map(topic => (
                  <span 
                    key={topic} 
                    className={`badge ${selectedTopics.includes(topic) ? 'btn-primary' : 'btn-secondary'}`} 
                    style={{ cursor: 'pointer', opacity: selectedTopics.includes(topic) ? 1 : 0.8 }}
                    onClick={() => toggleTopic(topic)}
                  >
                    {selectedTopics.includes(topic) ? '✓ ' : '+ '} {topic}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <button 
            className="btn btn-primary" 
            style={{ width: '100%', maxWidth: '300px' }}
            disabled={selectedTopics.length === 0 || loading}
            onClick={handleStartTest}
          >
            {loading ? 'Generating Test...' : 'Start Assessment'} <ChevronRight size={20} />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default TopicSelectionPage;
