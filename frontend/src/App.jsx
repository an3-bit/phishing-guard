import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import EmailForm from './components/EmailForm';
import ResultCard from './components/ResultCard';
import { AlertCircle, X, Clock, Trash2 } from 'lucide-react';

function App() {
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // History state
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('phishGuardHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const saveToHistory = (res, emailText) => {
    const newEntry = {
      id: Date.now(),
      date: new Date().toISOString(),
      label: res.label,
      risk_level: res.risk_level, // We now save the detailed risk level
      confidence: res.confidence,
      preview: emailText.substring(0, 60) + (emailText.length > 60 ? "..." : "")
    };
    const updated = [newEntry, ...history].slice(0, 10); // keep last 10
    setHistory(updated);
    localStorage.setItem('phishGuardHistory', JSON.stringify(updated));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('phishGuardHistory');
  };

  const handleSubmit = async (emailText) => {
    setIsLoading(true);
    setError(null);
    
    // Fallback to localhost if VITE_API_URL is not set
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    
    try {
      const response = await fetch(`${apiUrl}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email_text: emailText }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to analyze the email. Please try again.');
      }
      
      setResult(data);
      saveToHistory(data, emailText);
      
    } catch (err) {
      console.error("API Error:", err);
      setError(err.message || 'A network error occurred. Please make sure the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-cyan-50 flex flex-col">
      <Navbar />
      
      <main className="flex-grow pt-8 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center space-y-2 mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-cyan-900 tracking-tight">
              Phishing Email Detector
            </h1>
            <p className="text-cyan-700 text-lg">
              Powered by machine learning trained on real phishing data
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Main Area */}
            <div className="lg:col-span-2 space-y-8">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-grow text-red-800">
                    <p className="font-medium text-red-900">Error</p>
                    <p className="text-sm mt-1">{error}</p>
                  </div>
                  <button 
                    onClick={() => setError(null)}
                    className="text-red-400 hover:text-red-600 focus:outline-none"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}

              {result === null ? (
                <EmailForm onSubmit={handleSubmit} isLoading={isLoading} />
              ) : (
                <ResultCard result={result} onReset={handleReset} />
              )}
            </div>

            {/* Sidebar for History */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-cyan-900 text-lg flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-cyan-600" />
                  Recent Analyses
                </h3>
                {history.length > 0 && (
                  <button 
                    onClick={clearHistory}
                    className="text-cyan-600 hover:text-cyan-800 p-1 rounded-md transition-colors"
                    title="Clear History"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              {history.length === 0 ? (
                <div className="bg-white rounded-lg p-6 text-center border border-cyan-100 shadow-sm">
                  <p className="text-sm text-cyan-600">No history yet.</p>
                  <p className="text-xs text-cyan-500 mt-1">Analyses will appear here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map(item => {
                    let badgeClass = 'bg-green-100 text-green-700';
                    if (item.risk_level === 'CRITICAL') badgeClass = 'bg-purple-100 text-purple-800';
                    else if (item.risk_level === 'HIGH' || item.label === 'PHISHING') badgeClass = 'bg-red-100 text-red-700';
                    else if (item.risk_level === 'MEDIUM') badgeClass = 'bg-orange-100 text-orange-800';

                    return (
                    <div key={item.id} className="bg-white p-4 rounded-lg border border-cyan-100 shadow-sm transition-all hover:shadow-md">
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${badgeClass}`}>
                          {item.risk_level || item.label}
                        </span>
                        <span className="text-xs text-cyan-500 font-medium">{item.confidence}%</span>
                      </div>
                      <p className="text-sm text-cyan-800 break-words leading-tight italic">
                        "{item.preview}"
                      </p>
                      <p className="text-[10px] text-cyan-400 mt-2 text-right">
                        {new Date(item.date).toLocaleString()}
                      </p>
                    </div>
                  )})}
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
