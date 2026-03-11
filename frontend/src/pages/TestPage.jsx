import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Send, Clock, BookOpen } from 'lucide-react';
import { getQuestions, submitAnswers } from '../services/api';

const TestPage = ({ testId, userId, setResult }) => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!testId) {
      navigate('/');
      return;
    }

    const fetchQuestions = async () => {
      try {
        const data = await getQuestions(testId);
        setQuestions(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [testId, navigate]);

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer
      }));
      const data = await submitAnswers(testId, userId, formattedAnswers);
      setResult(data);
      navigate('/result');
    } catch (error) {
      console.error(error);
      alert('Failed to submit answers.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="app-container"><div className="glass-card">Loading questions...</div></div>;

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="app-container">
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Question {currentIndex + 1} of {questions.length}</span>
          <div className="badge badge-intermediate" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BookOpen size={14} /> {currentQuestion.topic}
          </div>
        </div>
        <div style={{ width: '100%', height: '6px', background: 'var(--glass-border)', borderRadius: '3px', overflow: 'hidden' }}>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            style={{ height: '100%', background: 'var(--primary)' }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="glass-card"
        >
          <div style={{ marginBottom: '2rem' }}>
            <span className={`badge badge-${currentQuestion.level.toLowerCase()}`} style={{ marginBottom: '1rem', display: 'inline-block' }}>
              {currentQuestion.level}
            </span>
            <h2 style={{ fontSize: '1.5rem', lineHeight: '1.4' }}>{currentQuestion.question}</h2>
          </div>

          {currentQuestion.type === 'mcq' ? (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {currentQuestion.options.map((option, idx) => (
                <label 
                  key={idx}
                  className={`btn btn-secondary`}
                  style={{ 
                    justifyContent: 'flex-start', 
                    padding: '1.2rem', 
                    border: answers[currentQuestion._id] === option ? '1px solid var(--primary)' : '1px solid var(--glass-border)',
                    background: answers[currentQuestion._id] === option ? 'rgba(99, 102, 241, 0.1)' : 'var(--glass-bg)',
                    textAlign: 'left'
                  }}
                >
                  <input 
                    type="radio" 
                    name="mcq" 
                    value={option} 
                    checked={answers[currentQuestion._id] === option}
                    onChange={() => handleAnswer(currentQuestion._id, option)}
                    style={{ display: 'none' }}
                  />
                  <div style={{ 
                    width: '20px', 
                    height: '20px', 
                    borderRadius: '50%', 
                    border: '2px solid var(--primary)', 
                    marginRight: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {answers[currentQuestion._id] === option && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)' }} />}
                  </div>
                  {option}
                </label>
              ))}
            </div>
          ) : (
            <div>
              <textarea 
                rows={8}
                placeholder="Write your answer or fix code here..."
                value={answers[currentQuestion._id] || ''}
                onChange={(e) => handleAnswer(currentQuestion._id, e.target.value)}
                style={{ fontFamily: 'monospace' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3rem' }}>
            <button 
              className="btn btn-secondary" 
              onClick={handlePrev}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={20} /> Previous
            </button>

            {currentIndex === questions.length - 1 ? (
              <button 
                className="btn btn-primary" 
                onClick={handleSubmit}
                disabled={submitting}
                style={{ background: 'linear-gradient(135deg, var(--success), #34d399)' }}
              >
                {submitting ? 'Submitting...' : 'Finish Test'} <Send size={20} />
              </button>
            ) : (
              <button 
                className="btn btn-primary" 
                onClick={handleNext}
              >
                Next Question <ChevronRight size={20} />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default TestPage;
