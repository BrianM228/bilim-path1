import React, { useState } from 'react';
import { Sparkles, Send, Loader2, Bot, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../i18n';
import { askAITutor } from '../services/aiService';
import { cn } from '../lib/utils';

interface AITutorProps {
  lang: Language;
  studentContext: string;
}

export function AITutor({ lang, studentContext }: AITutorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setAnswer('');
    
    const res = await askAITutor(question, studentContext, lang);
    setAnswer(res || '');
    setLoading(false);
  };

  return (
    <div className="fixed bottom-24 right-6 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-16 right-0 w-[350px] bg-white rounded-[32px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col"
          >
            <div className="bg-black p-6 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider">Bilim AI</h3>
                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest leading-none">Твой личный тьютор</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 h-[400px] overflow-y-auto bg-slate-50 space-y-4">
              {answer ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm"
                >
                  <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{answer}</p>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <Sparkles className="w-10 h-10 mb-2" />
                  <p className="text-[10px] font-bold uppercase tracking-widest">Задай любой вопрос по школьной программе</p>
                </div>
              )}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Думаю...</span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-slate-100">
              <div className="relative">
                <input 
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={lang === 'kg' ? 'Сурооңузду жазыңыз...' : 'Задай вопрос...'}
                  className="w-full p-4 pr-12 bg-slate-100 border border-transparent rounded-2xl focus:bg-white focus:border-emerald-500 outline-none transition-all text-sm"
                />
                <button 
                  type="submit"
                  disabled={loading}
                  className="absolute right-2 top-2 p-2 bg-black text-white rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300",
          isOpen ? "bg-rose-500 text-white rotate-90" : "bg-black text-white hover:bg-emerald-600"
        )}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
      </motion.button>
    </div>
  );
}
