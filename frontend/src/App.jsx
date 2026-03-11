import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import TopicSelectionPage from './pages/TopicSelectionPage';
import TestPage from './pages/TestPage';
import ResultPage from './pages/ResultPage';

function App() {
  const [testId, setTestId] = useState(null);
  const [userId, setUserId] = useState(null);
  const [result, setResult] = useState(null);

  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={<TopicSelectionPage setTestId={setTestId} setUserId={setUserId} />} 
        />
        <Route 
          path="/test" 
          element={<TestPage testId={testId} userId={userId} setResult={setResult} />} 
        />
        <Route 
          path="/result" 
          element={<ResultPage result={result} />} 
        />
      </Routes>
    </Router>
  );
}

export default App;
