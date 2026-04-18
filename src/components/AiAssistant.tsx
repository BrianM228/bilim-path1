import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Sparkles, GraduationCap, TrendingUp, BookOpen } from 'lucide-react';
import { Student, University } from '../types';
import { getAiAdvice } from '../services/aiService';
import { cn } from '../lib/utils';

interface AiAssistantProps {
  student: Student;
  universities: University[];
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ student, universities }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [advice, setAdvice] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const fetchAdvice = async () => {
    setLoading(true);
    const result = await getAiAdvice(`Ученик ${student.name}, GPA: ${student.gpa}, Кол-во вузов: ${universities.length}`);
    setAdvice(result);
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen && !advice) {
      fetchAdvice();
    }
  }, [isOpen]);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="mb-4 w-80 bg-white rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden"
          >
            <div className="bg-emerald-600 p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                <span className="font-semibold">Bilim Помощник</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:bg-emerald-700 p-1 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 space-y-4">
              {loading ? (
                <div className="flex flex-col items-center py-8 gap-3">
                  <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-gray-500 font-medium italic">Анализирую твой путь...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-emerald-50 p-3 rounded-xl text-sm text-emerald-900 leading-relaxed border border-emerald-100">
                    {advice}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button className="flex items-center gap-2 p-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-medium transition-colors">
                      <GraduationCap className="w-3 h-3 text-emerald-600" />
                      Где я пройду?
                    </button>
                    <button className="flex items-center gap-2 p-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-medium transition-colors">
                      <TrendingUp className="w-3 h-3 text-emerald-600" />
                      Как поднять GPA?
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-3 bg-gray-50 border-t border-gray-100 text-[10px] text-center text-gray-400 uppercase tracking-widest font-bold">
              Интеллектуальный помощник Bilim
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300",
          isOpen ? "bg-white text-emerald-600 border-2 border-emerald-600" : "bg-emerald-600 text-white"
        )}
      >
        {isOpen ? <X className="w-7 h-7" /> : <MessageCircle className="w-7 h-7" />}
      </motion.button>
    </div>
  );
};
