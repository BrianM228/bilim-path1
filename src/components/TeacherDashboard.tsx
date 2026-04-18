import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, User, BookOpen, Clock, CheckCircle, Search, Loader2 } from 'lucide-react';
import { Student, SUBJECTS, Grade } from '../types';
import { cn } from '../lib/utils';
import { collection, query, where, getDocs, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Language, translations } from '../i18n';

interface TeacherDashboardProps {
  onAddGrade: (studentId: string, subject: string, value: number) => void;
  lang: Language;
}

export function TeacherDashboard({ onAddGrade, lang }: TeacherDashboardProps) {
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0]);
  const t = translations[lang];
  const [gradeValue, setGradeValue] = useState(5);
  const [isAdding, setIsAdding] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentGrades, setStudentGrades] = useState<Grade[]>([]);

  useEffect(() => {
    if (searchTerm.length < 3) {
      setStudents([]);
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      setLoadingStudents(true);
      try {
        const q = query(collection(db, 'users'), where('role', '==', 'student'));
        const querySnapshot = await getDocs(q);
        const results = querySnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter((s: any) => 
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            (s.login && s.login.toLowerCase().includes(searchTerm.toLowerCase()))
          );
        setStudents(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingStudents(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  // Listen to selected student's grades
  useEffect(() => {
    if (!selectedStudent) {
      setStudentGrades([]);
      return;
    }
    const q = query(collection(db, 'users', selectedStudent.id, 'grades'), orderBy('date', 'desc'));
    return onSnapshot(q, (snap) => {
      setStudentGrades(snap.docs.map(doc => doc.data() as Grade));
    });
  }, [selectedStudent]);

  const handleSubmit = () => {
    if (!selectedStudent) return;
    onAddGrade(selectedStudent.id, selectedSubject, gradeValue);
    setIsAdding(true);
    setTimeout(() => setIsAdding(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0F0]">
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-emerald-600" /> {lang === 'kg' ? 'Мугалимдин панели' : 'Панель учителя'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="space-y-2 relative">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{lang === 'kg' ? 'Окуучуну издөө' : 'Поиск ученика'}</label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text"
                  placeholder={lang === 'kg' ? 'Аты-жөнүн же логинди (ID) жазыңыз...' : 'Введите имя или логин (ID)...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-emerald-500 transition-all text-sm"
                />
              </div>

              {loadingStudents && (
                <div className="absolute top-full left-0 right-0 z-10 p-4 bg-white border border-slate-100 rounded-2xl mt-2 shadow-xl flex justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                </div>
              )}

              {students.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-10 bg-white border border-slate-100 rounded-2xl mt-2 shadow-xl overflow-hidden max-h-60 overflow-y-auto">
                  {students.map(s => (
                    <button 
                      key={s.id}
                      onClick={() => {
                        setSelectedStudent(s);
                        setStudents([]);
                        setSearchTerm(s.name);
                      }}
                      className="w-full p-4 flex items-center gap-3 hover:bg-emerald-50 text-left transition-colors border-b border-slate-50 last:border-0"
                    >
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold text-xs">
                        {s.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-900">{s.name}</span>
                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">ID: {s.login || 'no-login'}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedStudent && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-4"
              >
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-emerald-700 font-bold shadow-sm">
                  {selectedStudent.name.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-sm text-emerald-900">{selectedStudent.name}</p>
                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">{lang === 'kg' ? 'Баалоо үчүн тандалды' : 'Выбран для оценки'}</p>
                </div>
              </motion.div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{lang === 'kg' ? 'Предмет' : 'Предмет'}</label>
              <select 
                value={selectedSubject} 
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-emerald-500 transition-all text-sm appearance-none"
              >
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{lang === 'kg' ? 'Баа' : 'Оценка'}</label>
              <div className="grid grid-cols-4 gap-2">
                {[5, 4, 3, 2].map(v => (
                  <button 
                    key={v}
                    onClick={() => setGradeValue(v)}
                    className={cn(
                      "py-4 rounded-2xl font-black text-xl border transition-all",
                      gradeValue === v 
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200" 
                        : "bg-white border-slate-200 hover:border-emerald-200"
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleSubmit}
              disabled={isAdding || !selectedStudent}
              className={cn(
                "w-full py-5 rounded-3xl font-bold text-lg flex items-center justify-center gap-3 transition-all",
                isAdding ? "bg-emerald-100 text-emerald-600" : "bg-black text-white hover:bg-slate-800 shadow-xl shadow-black/10 active:scale-95 disabled:opacity-30"
              )}
            >
              {isAdding ? <CheckCircle className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
              {isAdding ? (lang === 'kg' ? 'Даяр!' : 'Готово!') : (lang === 'kg' ? 'Коюу' : 'Выставить')}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0F0]">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-900 leading-none">
          <Clock className="w-5 h-5 text-slate-400" /> 
          {selectedStudent ? (lang === 'kg' ? `Журнал: ${selectedStudent.name}` : `Журнал: ${selectedStudent.name}`) : (lang === 'kg' ? 'Журналды көрүү үчүн окуучуну тандаңыз' : 'Выберите ученика для просмотра журнала')}
        </h3>
        <div className="space-y-3">
           {studentGrades.length === 0 && (
             <p className="text-slate-400 text-sm italic py-4">{lang === 'kg' ? 'Жазуулар жок' : 'Нет записей'}</p>
           )}
           {studentGrades.map((g, i) => (
             <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                   <span className="font-bold text-sm block">{g.subject}</span>
                   <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(g.date).toLocaleDateString()}</span>
                </div>
                <span className={cn(
                  "font-black text-2xl",
                  g.value >= 4 ? "text-emerald-600" : "text-amber-600"
                )}>{g.value}</span>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}
