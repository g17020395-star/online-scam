import React, { useState } from 'react';
import { ShieldCheck, Search, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

function App() {
  const [input, setInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsScanning(true);
    setResult(null);

    try {
      // Create a slight minimum delay for UI smoothness (scanning shield animation)
      const minDelay = new Promise(resolve => setTimeout(resolve, 2000));
      
      const responsePromise = fetch('http://localhost:3001/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ input })
      });

      const [response] = await Promise.all([responsePromise, minDelay]);

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error(error);
      setResult({
        score: 0,
        level: 'Error',
        analysis: "We couldn't reach the backend server to analyze this message. Make sure the Node.js server is running.",
        action: "Please retry in a moment."
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col items-center py-12 px-4 selection:bg-blue-100">
      
      {/* Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-2xl w-full mb-10"
      >
        <div className="flex justify-center mb-4">
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
            <ShieldCheck className="w-10 h-10 text-emerald-500" />
          </div>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight mb-3">
          ScamShield
        </h1>
        <p className="text-slate-500 text-lg">
          Your personal guardian against online scams. Paste any message, email, or link below and we'll analyze it for you safely.
        </p>
      </motion.div>

      {/* Main Card */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="w-full max-w-xl bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
      >
        <div className="p-6 sm:p-8">
          <form onSubmit={handleScan}>
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste the suspicious message, email content, or link here..."
                className="w-full min-h-[160px] p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none shadow-inner"
              />
            </div>
            
            <div className="mt-6">
              <button
                type="submit"
                disabled={isScanning || !input.trim()}
                className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-6 rounded-2xl font-semibold transition-all shadow-lg shadow-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
              >
                {isScanning ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  >
                    <Search className="w-5 h-5 text-emerald-100" />
                  </motion.div>
                ) : (
                  <Search className="w-5 h-5" />
                )}
                <span>{isScanning ? 'Analyzing Patterns...' : 'Check Safety'}</span>
              </button>
            </div>
          </form>

          {/* Scanning State */}
          {isScanning && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-8 text-center"
            >
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
                <motion.div
                  className="h-full bg-emerald-500 rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2.5, ease: "easeInOut" }}
                />
              </div>
              <p className="text-sm text-slate-500 font-medium animate-pulse">Running advanced pattern recognition...</p>
            </motion.div>
          )}

          {/* Results State */}
          {result && !isScanning && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-8 p-6 rounded-2xl border ${result.score > 50 ? 'bg-red-50/50 border-red-100' : 'bg-emerald-50/50 border-emerald-100'}`}
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 mt-1">
                  {result.score > 50 ? (
                    <ShieldAlert className="w-8 h-8 text-red-500" />
                  ) : (
                    <CheckCircle className="w-8 h-8 text-emerald-500" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className={`text-lg font-bold ${result.score > 50 ? 'text-red-700' : 'text-emerald-700'}`}>
                      {result.level}
                    </h3>
                    <div className={`px-3 py-1 rounded-full text-sm font-bold ${result.score > 50 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      Score: {result.score}/100
                    </div>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    {result.analysis}
                  </p>
                  <div className={`p-3 rounded-xl flex items-start space-x-2 ${result.score > 50 ? 'bg-red-100/50 text-red-800' : 'bg-emerald-100/50 text-emerald-800'}`}>
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 opacity-80" />
                    <p className="text-sm font-medium">{result.action}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Footer */}
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 text-center text-slate-400 text-sm max-w-sm"
      >
        We do not store your personal messages. All analysis is done securely and ephemerally.
      </motion.p>

    </div>
  );
}

export default App;
