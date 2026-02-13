
import React, { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import AnalysisView from './components/AnalysisView';
import { analyzeSymptoms } from './services/geminiService';
import { SymptomAnalysis } from './types';

const App: React.FC = () => {
  const [symptoms, setSymptoms] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<SymptomAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSymptoms(prev => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognitionRef.current.onerror = (e: any) => {
        if (e.error === 'not-allowed') {
          setError("Microphone access was denied. Please check your browser permissions to use voice input.");
        } else {
          console.error("Speech recognition error:", e.error);
        }
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = async () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setError(null);
      try {
        // Explicitly check for media permissions to provide clearer feedback
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setIsListening(true);
        recognitionRef.current?.start();
      } catch (err: any) {
        setError("Microphone access is required for voice input. Please enable it in your browser settings.");
      }
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeSymptoms(symptoms);
      setAnalysisResult(result);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try describing your symptoms differently.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearSymptoms = () => {
    setSymptoms('');
    setAnalysisResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-emerald-100 selection:text-emerald-900">
      <Header />
      
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12 md:py-24 space-y-16">
        {/* Welcome Section */}
        {!analysisResult && !isAnalyzing && (
          <div className="text-center space-y-6 mb-20 animate-in fade-in zoom-in-95 duration-1000">
            <h2 className="text-5xl md:text-7xl font-black text-slate-900 leading-[1] tracking-tight">
              Rural Health <span className="text-emerald-600">Assistant.</span>
            </h2>
            <p className="text-slate-500 text-2xl max-w-2xl mx-auto font-medium leading-relaxed">
              Safe, structured guidance for early health risk awareness. Speak or type your symptoms below.
            </p>
          </div>
        )}

        {/* Input Form */}
        <div className={`transition-all duration-700 ${analysisResult ? 'scale-95 opacity-50 blur-[2px] pointer-events-none' : 'scale-100 opacity-100'}`}>
          <form onSubmit={handleAnalyze} className="bg-white p-4 rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-200">
            <div className="relative group">
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Ex: I have a high fever, sharp chest pain, and a dry cough..."
                className="w-full h-56 p-10 text-2xl text-slate-800 bg-transparent resize-none focus:outline-none placeholder:text-slate-200 font-bold leading-relaxed"
                disabled={isAnalyzing}
              />
              <div className="absolute right-8 bottom-8 flex gap-4">
                {symptoms && (
                  <button
                    type="button"
                    onClick={() => setSymptoms('')}
                    className="p-5 rounded-2xl bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-6 rounded-3xl transition-all shadow-2xl group-focus-within:scale-110 active:scale-95 ${
                    isListening 
                    ? 'bg-rose-500 text-white animate-pulse shadow-rose-200' 
                    : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200'
                  }`}
                  title="Speak Symptoms"
                >
                  {isListening ? (
                    <div className="flex gap-1.5 items-center">
                      <div className="w-1.5 h-4 bg-white rounded-full"></div>
                      <div className="w-1.5 h-7 bg-white rounded-full"></div>
                      <div className="w-1.5 h-4 bg-white rounded-full"></div>
                    </div>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            
            <div className="px-6 py-6 border-t border-slate-50 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-slate-400">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-black uppercase tracking-widest">Confidential Rural Care AI</span>
              </div>
              <button
                type="submit"
                disabled={isAnalyzing || !symptoms.trim()}
                className={`px-16 py-6 rounded-[2rem] font-black text-xl transition-all active:scale-95 disabled:opacity-30 disabled:active:scale-100 ${
                  isAnalyzing 
                  ? 'bg-slate-200 text-slate-400' 
                  : 'bg-slate-900 text-white hover:bg-black shadow-2xl shadow-slate-300'
                }`}
              >
                {isAnalyzing ? 'Analyzing Symptoms...' : 'Run Health Check'}
              </button>
            </div>
          </form>
        </div>

        {error && (
          <div className="p-8 bg-rose-50 border-2 border-rose-100 text-rose-700 rounded-[2rem] flex items-center gap-6 animate-in slide-in-from-top-4 font-bold shadow-sm">
            <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center shrink-0">
              <span className="text-2xl">⚠️</span>
            </div>
            <p className="text-lg leading-snug">{error}</p>
          </div>
        )}

        {analysisResult && (
          <div className="space-y-12 animate-in fade-in slide-in-from-top-12 duration-1000">
            <div className="flex items-center justify-between px-4">
              <h3 className="text-3xl font-black text-slate-900 tracking-tight">Your Health Report</h3>
              <button 
                onClick={clearSymptoms}
                className="group flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-black text-lg transition-all"
              >
                <span className="group-hover:-translate-x-2 transition-transform">←</span>
                Start New Report
              </button>
            </div>
            <AnalysisView analysis={analysisResult} />
          </div>
        )}

        {/* Quick Tips */}
        {!analysisResult && !isAnalyzing && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
            {[
              { icon: '🏥', title: 'Remote Support', text: 'Optimized for areas with limited medical facilities.' },
              { icon: '🗣️', title: 'Voice Powered', text: 'Speak symptoms clearly to receive audio summaries.' },
              { icon: '🛡️', title: 'Early Warning', text: 'Identify high-risk signs before they become emergencies.' }
            ].map((tip, idx) => (
              <div key={idx} className="p-10 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                <span className="text-5xl mb-6 block group-hover:scale-110 transition-transform">{tip.icon}</span>
                <h4 className="font-black text-slate-900 mb-3 uppercase tracking-tighter text-sm">{tip.title}</h4>
                <p className="text-base text-slate-500 leading-relaxed font-medium">{tip.text}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="py-20 border-t border-slate-100 bg-white">
        <div className="max-w-4xl mx-auto px-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="text-center md:text-left">
              <p className="text-slate-900 font-black text-lg">Village Health Link</p>
              <p className="text-slate-400 text-sm font-bold mt-2">Connecting remote communities to early health awareness.</p>
            </div>
            <div className="flex gap-10">
              <a href="#" className="text-slate-400 hover:text-emerald-600 text-xs font-black transition-colors uppercase tracking-[0.2em]">Contact</a>
              <a href="#" className="text-slate-400 hover:text-emerald-600 text-xs font-black transition-colors uppercase tracking-[0.2em]">Privacy</a>
            </div>
          </div>
          <div className="mt-20 pt-10 border-t border-slate-50 text-center">
             <p className="text-[11px] text-slate-300 font-black uppercase tracking-[0.3em] leading-loose italic max-w-3xl mx-auto">
               Important: This tool is for educational risk awareness only. If you are experiencing a life-threatening emergency, find the nearest medical help or transport immediately.
             </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
