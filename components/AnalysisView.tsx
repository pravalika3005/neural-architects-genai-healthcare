
import React, { useState, useRef } from 'react';
import { SymptomAnalysis, RiskLevel, UrgencyLevel } from '../types';
import { generateSpeech, decodeAudioData } from '../services/geminiService';

interface AnalysisViewProps {
  analysis: SymptomAnalysis;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ analysis }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const handlePlayVoice = async () => {
    if (isPlaying) return;
    setIsPlaying(true);
    try {
      const audioBytes = await generateSpeech(analysis.voiceFriendlySummary);
      if (audioBytes) {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        if (audioCtxRef.current.state === 'suspended') {
          await audioCtxRef.current.resume();
        }
        const audioBuffer = await decodeAudioData(audioBytes, audioCtxRef.current);
        const source = audioCtxRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioCtxRef.current.destination);
        source.onended = () => setIsPlaying(false);
        source.start();
      } else {
        setIsPlaying(false);
      }
    } catch (err) {
      console.error("Audio playback error:", err);
      setIsPlaying(false);
    }
  };

  const riskStyles = {
    [RiskLevel.LOW]: { bg: 'bg-emerald-50', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-800' },
    [RiskLevel.MEDIUM]: { bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-800' },
    [RiskLevel.HIGH]: { bg: 'bg-rose-50', border: 'border-rose-200', badge: 'bg-rose-100 text-rose-800' },
  };

  const style = riskStyles[analysis.riskLevel] || riskStyles[RiskLevel.LOW];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/60 border border-slate-200 overflow-hidden">
        {/* Header Section */}
        <div className={`px-8 py-6 border-b flex flex-wrap items-center justify-between gap-4 ${style.bg} ${style.border}`}>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Risk Assessment</span>
            <span className={`w-fit px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${style.badge}`}>
              {analysis.riskLevel} Risk
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-right">Confidence Level</span>
            <span className="text-sm font-bold text-slate-700">{analysis.confidenceLevel}</span>
          </div>
        </div>

        <div className="p-8 md:p-12 space-y-12">
          {/* Main Findings */}
          <section>
            <h3 className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">1. Possible Conditions</h3>
            <p className="text-3xl font-black text-slate-900 leading-tight">
              {analysis.possibleConditions}
            </p>
          </section>

          {/* Explanation & Urgency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="bg-slate-50/50 p-8 rounded-3xl border border-slate-100">
              <h3 className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-4 text-emerald-600">3. Severity Explanation</h3>
              <p className="text-slate-700 text-lg leading-relaxed font-medium">
                {analysis.severityExplanation}
              </p>
            </section>
            <section className="bg-slate-900 p-8 rounded-3xl text-white flex flex-col justify-center">
              <h3 className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">5. Urgency Level</h3>
              <p className="text-2xl font-black">{analysis.urgencyLevel}</p>
            </section>
          </div>

          {/* Recommended Actions */}
          <section>
            <h3 className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">4. Recommended Actions</h3>
            <div className="flex items-start gap-6 p-6 rounded-3xl bg-emerald-50 border border-emerald-100">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-slate-900 text-xl font-bold leading-snug">
                {analysis.recommendedActions}
              </p>
            </div>
          </section>

          {/* Warning Signs & Prevention */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            <section>
              <h3 className="text-rose-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">8. Emergency Warning Signs</h3>
              <p className="text-slate-700 font-bold border-l-4 border-rose-400 pl-4">{analysis.emergencyWarningSigns}</p>
            </section>
            <section>
              <h3 className="text-emerald-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">6. Preventive Advice</h3>
              <p className="text-slate-700 font-medium">{analysis.preventiveAdvice}</p>
            </section>
          </div>

          {/* Voice Summary */}
          <section className="pt-10 border-t border-slate-100">
             <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
               <div className="max-w-xl">
                 <h3 className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">7. Voice Summary</h3>
                 <p className="text-slate-600 text-xl italic leading-relaxed font-medium">"{analysis.voiceFriendlySummary}"</p>
               </div>
               <button 
                 onClick={handlePlayVoice}
                 disabled={isPlaying}
                 className={`flex items-center justify-center gap-4 px-10 py-6 rounded-2xl font-black transition-all shadow-2xl ${
                   isPlaying 
                   ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                   : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-emerald-200'
                 }`}
               >
                 {isPlaying ? (
                    <div className="flex gap-1.5 items-center">
                      <div className="w-2 h-5 bg-emerald-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-8 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.1s]"></div>
                      <div className="w-2 h-5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    </div>
                 ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.983 5.983 0 01-1.414 4.243 1 1 0 11-1.415-1.415A3.984 3.984 0 0013 10a3.984 3.984 0 00-1.414-2.829 1 1 0 010-1.415z" clipRule="evenodd" />
                      </svg>
                      <span className="text-lg">Listen to Summary</span>
                    </>
                 )}
               </button>
             </div>
          </section>
        </div>

        {/* Footer Disclaimer */}
        <div className="px-10 py-6 bg-slate-50 border-t border-slate-100">
           <p className="text-[11px] text-slate-500 text-center leading-normal max-w-2xl mx-auto italic font-medium">
             <strong>10. Medical Disclaimer:</strong> {analysis.medicalDisclaimer}
           </p>
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;
