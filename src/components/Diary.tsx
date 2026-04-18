import React from 'react';
import { motion } from 'motion/react';
import { ClipboardList, CheckCircle2, Circle, Star } from 'lucide-react';
import { cn } from '../lib/utils';

const DIARY_DATA = [
  { subject: 'Математика', task: 'Стр. 145, задачи 12-15. Подготовиться к тесту.', deadline: 'Завтра', completed: true },
  { subject: 'Физика', task: 'Лабораторная работа №4. Оформить отчет.', deadline: 'Через 2 дня', completed: false },
  { subject: 'Английский', task: 'Выучить 20 новых слов по теме "Технологии".', deadline: 'Завтра', completed: false },
  { subject: 'Литература', task: 'Прочитать 3 главы "Путь Абая".', deadline: 'Пятница', completed: false },
];

export const Diary: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-emerald-600" />
          Домашние задания
        </h2>
        <button className="text-xs font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl hover:bg-emerald-100 transition-colors">
          Добавить задачу
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {DIARY_DATA.map((item, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.01 }}
            className={cn(
              "bg-white p-6 rounded-3xl border shadow-sm flex items-start gap-4 transition-all",
              item.completed ? "border-emerald-100 bg-emerald-50/20" : "border-slate-100"
            )}
          >
            <button className={cn(
              "mt-1 w-6 h-6 rounded-full flex items-center justify-center transition-colors",
              item.completed ? "bg-emerald-500 text-white" : "border-2 border-slate-200 text-slate-200 hover:border-emerald-500"
            )}>
              {item.completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
            </button>
            
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{item.subject}</h3>
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-lg",
                  item.deadline === 'Завтра' ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-500"
                )}>
                  {item.deadline}
                </span>
              </div>
              <p className={cn(
                "text-sm mt-2 leading-relaxed",
                item.completed ? "text-slate-400 line-through" : "text-slate-600"
              )}>
                {item.task}
              </p>
              <div className="mt-4 flex items-center gap-2">
                <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">+20 PTS за выполнение</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
