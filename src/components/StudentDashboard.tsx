import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Award, UserCircle, ChevronRight, School, Star } from 'lucide-react';
import { Student, Review, UNIVERSITIES } from '../types';
import { cn } from '../lib/utils';
import { UniversityPrediction } from './UniversityPrediction';
import { Quests } from './Quests';
import { Reviews } from './Reviews';
import { Language, translations } from '../i18n';

interface StudentDashboardProps {
  student: Student;
  reviews: Review[];
  onAddReview: (review: Review) => void;
  lang: Language;
}

export function StudentDashboard({ student, reviews, onAddReview, lang }: StudentDashboardProps) {
  const t = translations[lang];
  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<TrendingUp className="w-6 h-6 text-emerald-600" />}
          label={t.gpa}
          value={student.gpa.toString()}
          subValue={lang === 'kg' ? "Өткөн айга караганда +0.2" : "+0.2 с прошлого месяца"}
          color="emerald"
        />
        <StatCard 
          icon={<Award className="w-6 h-6 text-amber-600" />}
          label={lang === 'kg' ? 'Активдүүлүк упайлары' : 'Баллы активности'}
          value={student.totalPoints.toLocaleString()}
          subValue={lang === 'kg' ? "Класстагы Топ-5" : "Топ-5 в классе"}
          color="amber"
         />
        <StatCard 
          icon={<UserCircle className="w-6 h-6 text-indigo-600" />}
          label={t.attendance}
          value={`${student.attendance}%`}
          subValue={lang === 'kg' ? "Мыкты жыйынтык" : "Отличный результат"}
          color="indigo"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <UniversityPrediction student={student} universities={UNIVERSITIES} />
          
          <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0F0]">
            <h3 className="text-xl font-bold mb-6">{lang === 'kg' ? 'Сиздин акыркы бааларыңыз' : 'Ваши последние оценки'}</h3>
            <div className="space-y-4">
              {student.grades.slice(-5).reverse().map((grade, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-[#F9F9F9] rounded-2xl border border-[#F0F0F0]">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl",
                      grade.value === 5 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {grade.value}
                    </div>
                    <div>
                      <p className="font-bold">{grade.subject}</p>
                      <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">{grade.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-emerald-600">+{grade.points} PTS</span>
                    <ChevronRight className="w-5 h-5 text-slate-300" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Reviews 
            student={student} 
            reviews={reviews} 
            onAddReview={onAddReview} 
          />
        </div>

        <div className="space-y-8">
          <Quests quests={student.quests} />
          
          <div className="bg-[#141414] rounded-[32px] p-8 text-white">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" /> {lang === 'kg' ? 'Тандалган' : 'Избранное'}
            </h3>
            <div className="space-y-4 opacity-70">
              <p className="text-sm italic">{lang === 'kg' ? 'ЖОЖдорду издеп жана сактап коюңуз, алардын окууга кирүү мүмкүнчүлүгүн байкап туруңуз.' : 'Ищите и сохраняйте вузы, чтобы отслеживать шансы на поступление.'}</p>
              <div className="h-40 flex items-center justify-center border-2 border-dashed border-white/20 rounded-2xl">
                 <School className="w-12 h-12 opacity-20" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, color }: { icon: React.ReactNode, label: string, value: string, subValue: string, color: 'emerald' | 'amber' | 'indigo' }) {
  const colors = {
    emerald: "bg-emerald-50 border-emerald-100 text-emerald-600",
    amber: "bg-amber-50 border-amber-100 text-amber-600",
    indigo: "bg-indigo-50 border-indigo-100 text-indigo-600"
  };

  return (
    <div className="bg-white p-8 rounded-[32px] shadow-sm border border-[#F0F0F0] flex flex-col gap-6">
      <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center border", colors[color])}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-2">{label}</p>
        <p className="text-4xl font-black">{value}</p>
        <p className="text-xs font-medium text-slate-500 mt-2">{subValue}</p>
      </div>
    </div>
  );
}
