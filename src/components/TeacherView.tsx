import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Save, User, Book, Star, CheckCircle2, Sparkles } from 'lucide-react';
import { Student, SUBJECTS } from '../types';

interface TeacherViewProps {
  student: Student;
  onAddGrade: (subject: string, value: number) => void;
}

export const TeacherView: React.FC<TeacherViewProps> = ({ student, onAddGrade }) => {
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0]);
  const [selectedGrade, setSelectedGrade] = useState<number>(5);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      onAddGrade(selectedSubject, selectedGrade);
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }, 800);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-indigo-600 p-8 text-white">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <User className="w-8 h-8" />
            Панель Учителя
          </h2>
          <p className="text-indigo-100 mt-2">Выставление оценок и учет активности</p>
        </div>

        <div className="p-8 space-y-8">
          <div className="flex items-center gap-4 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
            <div className="w-12 h-12 bg-indigo-200 rounded-full flex items-center justify-center text-indigo-700 font-bold text-xl">
              {student.name[0]}
            </div>
            <div>
              <p className="font-bold text-gray-900">{student.name}</p>
              <p className="text-sm text-indigo-600 font-medium">Класс: {student.class}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                <Book className="w-4 h-4" /> Предмет
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-indigo-500 focus:ring-0 transition-all outline-none font-medium"
              >
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                <Star className="w-4 h-4" /> Оценка
              </label>
              <div className="flex justify-between gap-2">
                {[2, 3, 4, 5].map(grade => (
                  <button
                    key={grade}
                    onClick={() => setSelectedGrade(grade)}
                    className={`flex-1 py-4 rounded-xl font-bold text-xl transition-all ${
                      selectedGrade === grade 
                        ? 'bg-indigo-600 text-white shadow-lg scale-105' 
                        : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`w-full py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
              showSuccess 
                ? 'bg-emerald-500 text-white' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl active:scale-95'
            }`}
          >
            {isSaving ? (
              <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
            ) : showSuccess ? (
              <>
                <CheckCircle2 className="w-6 h-6" />
                Оценка сохранена!
              </>
            ) : (
              <>
                <Save className="w-6 h-6" />
                Выставить оценку
              </>
            )}
          </button>
        </div>
      </div>
      
      <div className="mt-8 p-6 bg-amber-50 rounded-2xl border border-amber-100">
        <h3 className="font-bold text-amber-800 flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5" /> Геймификация
        </h3>
        <p className="text-sm text-amber-700 leading-relaxed">
          За оценку "5" ученик получит <b>50 баллов</b> Bilim Path. 
          Это поможет ему в прогнозе поступления в ВУЗ.
        </p>
      </div>
    </div>
  );
};
