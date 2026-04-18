import React from 'react';
import { motion } from 'motion/react';
import { Target, CheckCircle2, Circle } from 'lucide-react';
import { Quest } from '../types';
import { cn } from '../lib/utils';

interface QuestsProps {
  quests: Quest[];
}

export function Quests({ quests }: QuestsProps) {
  return (
    <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0F0]">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Target className="w-6 h-6 text-black" /> Квесты
        </h3>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          {quests.filter(q => q.completed).length} / {quests.length}
        </span>
      </div>

      <div className="space-y-4">
        {quests.map((q) => (
          <div 
            key={q.id} 
            className={cn(
              "flex items-center gap-4 p-4 rounded-2xl border transition-all",
              q.completed ? "bg-emerald-50 border-emerald-100" : "bg-slate-50 border-transparent hover:border-slate-200"
            )}
          >
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center",
              q.completed ? "bg-emerald-100 text-emerald-600" : "bg-white text-slate-400 border border-slate-200 shadow-sm"
            )}>
              {q.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
            </div>
            <div className="flex-1">
              <p className={cn("text-sm font-bold", q.completed ? "text-emerald-900" : "text-slate-700")}>{q.title}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">+{q.reward} PTS</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-6 bg-[#141414] rounded-2xl text-white text-center">
         <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Ваш прогресс</p>
         <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-3">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(quests.filter(q => q.completed).length / quests.length) * 100}%` }}
              className="h-full bg-emerald-400"
            />
         </div>
         <p className="text-xs font-bold">Выполните еще 1 квест для получения бонуса!</p>
      </div>
    </div>
  );
}
