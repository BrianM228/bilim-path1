import React from 'react';
import { motion } from 'motion/react';
import { Target, Info, CheckCircle, GraduationCap } from 'lucide-react';
import { Student, University, Faculty } from '../types';
import { cn } from '../lib/utils';

interface UniversityPredictionProps {
  student: Student;
  universities: University[];
}

export function UniversityPrediction({ student, universities }: UniversityPredictionProps) {
  const calculateChance = (faculty: Faculty) => {
    const gpaDiff = student.gpa - faculty.requiredGpa;
    const pointsDiff = student.totalPoints - faculty.requiredPoints;
    if (gpaDiff >= 0 && pointsDiff >= 0) return 'high';
    if (gpaDiff >= -0.5 || pointsDiff >= -300) return 'medium';
    return 'low';
  };

  return (
    <div className="bg-white rounded-[40px] p-8 md:p-10 shadow-sm border border-[#F0F0F0]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h2 className="text-3xl font-black tracking-tight mb-2 flex items-center gap-3">
             <GraduationCap className="w-10 h-10 text-black" /> Путь в ВУЗ
          </h2>
          <p className="text-slate-400 font-medium max-w-md">Интеллектуальный анализ ваших шансов на поступление на основе текущих баллов и GPA.</p>
        </div>
        <div className="flex items-center gap-4 bg-[#141414] text-white px-6 py-4 rounded-3xl">
           <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 leading-none mb-1">Ваш ОРТ прогноз</p>
              <p className="text-2xl font-black">{student.ortScore}</p>
           </div>
           <div className="w-px h-10 bg-white/10" />
           <Target className="w-6 h-6 text-emerald-400" />
        </div>
      </div>

      <div className="space-y-6">
        {universities.map((uni) => (
          <div key={uni.id} className="p-8 bg-[#F9F9F9] rounded-[32px] border border-[#F0F0F0] hover:bg-white hover:shadow-xl hover:shadow-slate-100 transition-all group">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h3 className="text-xl font-bold group-hover:text-emerald-600 transition-colors">{uni.name}</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{uni.city} • {uni.costValue}</p>
              </div>
              <span className="px-4 py-2 bg-white rounded-xl border border-[#F0F0F0] text-[10px] font-bold uppercase tracking-tighter">
                {uni.direction}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {uni.faculties.map((f) => {
                const chance = calculateChance(f);
                return (
                  <div key={f.id} className="bg-white p-5 rounded-2xl border border-[#F0F0F0] flex items-center justify-between group/faculty active:scale-[0.98] transition-transform">
                    <div>
                      <div className="flex items-center gap-2">
                         <p className="font-bold text-sm">{f.name}</p>
                         <Info className="w-3.5 h-3.5 text-slate-300" />
                      </div>
                      <div className="flex gap-3 mt-2">
                         <span className="text-[10px] font-bold text-slate-400">MIN GPA: {f.requiredGpa}</span>
                         <span className="text-[10px] font-bold text-slate-400">MIN PTS: {f.requiredPoints}</span>
                      </div>
                    </div>
                    <div className={cn(
                      "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest",
                      chance === 'high' ? "bg-emerald-50 text-emerald-600" :
                      chance === 'medium' ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"
                    )}>
                      {chance === 'high' ? 'Высокие' : chance === 'medium' ? 'Средние' : 'Низкие'}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
