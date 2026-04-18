import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, GraduationCap, MapPin, DollarSign, Languages, Info, ExternalLink, Star, Search, Filter } from 'lucide-react';
import { GlobalUniversity, GLOBAL_UNIVERSITIES, Student } from '../types';
import { cn } from '../lib/utils';

interface GlobalUniversitiesProps {
  student: Student;
  onToggleFavorite: (id: string) => void;
}

export const GlobalUniversities: React.FC<GlobalUniversitiesProps> = ({ student, onToggleFavorite }) => {
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [selectedUni, setSelectedUni] = useState<GlobalUniversity | null>(null);

  const countries = ['all', ...Array.from(new Set(GLOBAL_UNIVERSITIES.map(u => u.country)))];

  const filtered = GLOBAL_UNIVERSITIES.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                         u.country.toLowerCase().includes(search.toLowerCase());
    const matchesCountry = countryFilter === 'all' || u.country === countryFilter;
    return matchesSearch && matchesCountry;
  });

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Globe className="w-7 h-7 text-blue-600" />
            Зарубежные ВУЗы
          </h2>
          <p className="text-slate-500 mt-1">Твое окно в мир глобального образования</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex items-center bg-white rounded-xl px-4 py-2 border border-slate-200 shadow-sm w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input 
              type="text" 
              placeholder="Поиск по названию..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full"
            />
          </div>
          <select 
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium outline-none cursor-pointer hover:border-blue-500 transition-colors shadow-sm w-full sm:w-auto"
          >
            {countries.map(c => (
              <option key={c} value={c}>
                {c === 'all' ? 'Все страны' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((uni) => (
          <motion.div
            key={uni.id}
            layoutId={uni.id}
            onClick={() => setSelectedUni(uni)}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                <GraduationCap className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(uni.id);
                }}
                className={cn(
                  "p-2 rounded-xl transition-colors",
                  student.favorites.includes(uni.id) ? "text-rose-500 bg-rose-50" : "text-slate-300 hover:text-rose-500 hover:bg-rose-50"
                )}
              >
                <Star className={cn("w-5 h-5", student.favorites.includes(uni.id) && "fill-current")} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{uni.name}</h3>
                <div className="flex items-center gap-1.5 text-slate-500 text-sm mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {uni.country}
                  <span className="mx-1">•</span>
                  <span className="font-bold text-blue-600">Rank #{uni.rank}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge icon={<DollarSign className="w-3 h-3" />} label={uni.costPerYear} />
                <Badge icon={<Languages className="w-3 h-3" />} label={uni.language} />
              </div>

              <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-blue-600 font-bold text-sm">
                <span>Подробнее</span>
                <Info className="w-4 h-4" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedUni && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUni(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" 
            />
            <motion.div
              layoutId={selectedUni.id}
              className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl relative z-10 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{selectedUni.name}</h3>
                  <p className="text-slate-500 flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4" /> {selectedUni.country}
                  </p>
                </div>
                <button 
                  onClick={() => setSelectedUni(null)}
                  className="p-2 bg-slate-100 rounded-full hover:bg-slate-200"
                >
                  <ExternalLink className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              <div className="space-y-6">
                <section>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">О университете</h4>
                  <p className="text-slate-600 text-sm leading-relaxed">{selectedUni.description}</p>
                </section>

                <section>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Требования</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedUni.requirements.map(req => (
                      <div key={req} className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-blue-700 text-xs font-bold flex items-center gap-2">
                        <Star className="w-3 h-3" /> {req}
                      </div>
                    ))}
                  </div>
                </section>

                <div className="grid grid-cols-2 gap-4 py-6 border-y border-slate-100">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Стоимость обучения</p>
                    <p className="font-bold text-slate-900">{selectedUni.costPerYear}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Язык обучения</p>
                    <p className="font-bold text-slate-900">{selectedUni.language}</p>
                  </div>
                </div>

                <a 
                  href={selectedUni.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                >
                  Перейти на сайт <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

function Badge({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium">
      {icon}
      {label}
    </div>
  );
}
