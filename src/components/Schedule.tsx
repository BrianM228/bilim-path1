import React from 'react';
import { motion } from 'motion/react';
import { Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';

const SCHEDULE_DATA = [
  { time: '08:00 - 08:45', subject: 'Математика', room: 'Каб. 302', teacher: 'Иванова А.А.' },
  { time: '08:55 - 09:40', subject: 'Физика', room: 'Каб. 205', teacher: 'Петров С.В.' },
  { time: '09:50 - 10:35', subject: 'Кыргыз тили', room: 'Каб. 101', teacher: 'Аманбекова Г.Ж.' },
  { time: '10:55 - 11:40', subject: 'История', room: 'Каб. 404', teacher: 'Сидоров К.М.' },
  { time: '11:50 - 12:35', subject: 'Информатика', room: 'Каб. 308', teacher: 'Ли Т.В.' },
];

export const Schedule: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <CalendarIcon className="w-6 h-6 text-indigo-500" />
          Расписание на сегодня
        </h2>
        <div className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
          Понедельник, 10 Апреля
        </div>
      </div>

      <div className="space-y-3">
        {SCHEDULE_DATA.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-6 group hover:border-indigo-200 transition-all"
          >
            <div className="flex flex-col items-center justify-center w-24 shrink-0 border-r border-slate-100 pr-6">
              <Clock className="w-4 h-4 text-slate-400 mb-1" />
              <span className="text-xs font-bold text-slate-600 text-center">{item.time}</span>
            </div>
            
            <div className="flex-1">
              <h3 className="font-bold text-slate-900 text-lg">{item.subject}</h3>
              <div className="flex items-center gap-4 mt-1">
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {item.room}
                </span>
                <span className="text-xs text-slate-500 font-medium">{item.teacher}</span>
              </div>
            </div>

            <div className="w-2 h-2 rounded-full bg-slate-200 group-hover:bg-indigo-500 transition-colors" />
          </motion.div>
        ))}
      </div>
    </div>
  );
};
