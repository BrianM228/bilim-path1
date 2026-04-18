import React from 'react';
import { motion } from 'motion/react';
import { Heart, TrendingUp, Calendar, AlertCircle, MessageSquare } from 'lucide-react';
import { Student, Review } from '../types';
import { cn } from '../lib/utils';
import { Language, translations } from '../i18n';

interface ParentDashboardProps {
  student: Student;
  reviews: Review[];
  lang: Language;
}

export function ParentDashboard({ student, reviews, lang }: ParentDashboardProps) {
  const schoolReviews = reviews.filter(r => r.targetId === student.schoolId);
  const t = translations[lang];

  return (
    <div className="space-y-8">
      {/* Overview */}
      <div className="bg-[#141414] rounded-[32px] p-8 text-white flex flex-col md:flex-row gap-8 items-center border border-white/10 shadow-2xl">
        <div className="w-24 h-24 rounded-full bg-indigo-100 border-4 border-white/20 overflow-hidden shrink-0">
          <img src={`https://picsum.photos/seed/child/200`} className="w-full h-full object-cover" />
        </div>
        <div className="text-center md:text-left">
          <h2 className="text-2xl font-black mb-1">{lang === 'kg' ? `${student.name.split(' ')[0]} окуу жетишкендиги` : `Успеваемость ${student.name.split(' ')[0]}`}</h2>
          <p className="text-indigo-200 text-sm font-medium">{lang === 'kg' ? "Сиздин балаңыз азыр класстагы рейтингде 4-орунда турат." : "Ваш ребенок сейчас занимает 4 место в рейтинге класса."}</p>
        </div>
        <div className="ml-auto flex gap-4">
           <div className="p-4 bg-white/10 rounded-2xl text-center min-w-[100px]">
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">GPA</p>
              <p className="text-2xl font-black">{student.gpa}</p>
           </div>
           <div className="p-4 bg-white/10 rounded-2xl text-center min-w-[100px]">
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">{lang === 'kg' ? 'Пропустдор' : 'Пропуски'}</p>
              <p className="text-2xl font-black">{100 - student.attendance}%</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Child Progress */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0F0]">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-emerald-600" /> {lang === 'kg' ? 'Окууга тиешелүү акыркы окуялар' : 'Последние события в учебе'}
            </h3>
            <div className="space-y-4">
              {student.grades.slice(-6).reverse().map((g, i) => (
                <div key={i} className="flex items-center gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-colors group">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center font-bold",
                    g.value === 5 ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                  )}>
                    {g.value}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm">{g.subject}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{g.date}</p>
                  </div>
                  <div className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500 group-hover:bg-emerald-100 group-hover:text-emerald-700 transition-colors">
                    {lang === 'kg' ? 'ТЕКШЕРИЛДИ' : 'ПРОВЕРЕНО'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0F0]">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-indigo-600" /> {lang === 'kg' ? `Мектеп жөнүндө пикирлер (${student.schoolName})` : `Отзывы о школе (${student.schoolName})`}
            </h3>
            <div className="space-y-6">
              {schoolReviews.length === 0 ? (
                <p className="text-slate-400 italic text-sm">{lang === 'kg' ? 'Мектебиңиз жөнүндө азырынча пикирлер жок.' : 'Пока нет отзывов о вашей школе.'}</p>
              ) : (
                schoolReviews.map((r, i) => (
                  <div key={i} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-bold text-slate-600">{r.authorName}</span>
                      </div>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(s => (
                          <div key={s} className={cn("w-1.5 h-1.5 rounded-full", s <= r.rating ? "bg-amber-400" : "bg-slate-200")} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Alerts & Reminders */}
        <div className="space-y-8">
          <div className="bg-rose-50 rounded-[32px] p-8 border border-rose-100">
             <h3 className="text-lg font-bold text-rose-800 mb-4 flex items-center gap-2">
               <AlertCircle className="w-5 h-5" /> {lang === 'kg' ? 'Маанилүү' : 'Важное'}
             </h3>
             <ul className="space-y-4">
                <li className="flex gap-3">
                   <div className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                   <p className="text-sm text-rose-700">{lang === 'kg' ? `${student.name.split(' ')[0]} шейшемби күнү биринчи сабакка (Физика) кечиккен.` : `${student.name.split(' ')[0]} опоздал на первый урок (Физика) во вторник.`}</p>
                </li>
                <li className="flex gap-3">
                   <div className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                   <p className="text-sm text-rose-700">{lang === 'kg' ? '20-апрелге чейин олимпиадага катышууну ырастоо зарыл.' : 'Необходимо подтвердить участие в олимпиаде до 20 апреля.'}</p>
                </li>
             </ul>
          </div>

          <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0F0]">
             <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
               <Calendar className="w-5 h-5 text-indigo-600" /> {lang === 'kg' ? 'Баланын расписаниеси' : 'Расписание ребенка'}
             </h3>
             <div className="space-y-3">
                {[
                  { time: '08:00 - 08:45', sub: lang === 'kg' ? 'Математика' : 'Математика' },
                  { time: '08:55 - 09:40', sub: lang === 'kg' ? 'Информатика' : 'Информатика' },
                  { time: '09:50 - 10:35', sub: lang === 'kg' ? 'Тарых' : 'История' },
                ].map((s, i) => (
                  <div key={i} className="flex justify-between items-center text-sm py-2 border-b border-slate-50 last:border-0">
                    <span className="text-slate-400 font-medium">{s.time}</span>
                    <span className="font-bold text-slate-800">{s.sub}</span>
                  </div>
                ))}
             </div>
             <button className="w-full mt-6 py-3 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-xs hover:bg-indigo-100 transition-colors">
                {lang === 'kg' ? 'Бардык күндөрдү көрүү' : 'Смотреть все дни'}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <div className={cn("bg-slate-200 rounded-full p-1", className)}>
      <svg className="w-full h-full text-slate-500" fill="currentColor" viewBox="0 0 20 20">
        <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
      </svg>
    </div>
  )
}
