import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  GraduationCap, 
  UserCircle2,
  Bell,
  LayoutDashboard,
  ClipboardList,
  MessageSquare,
  Globe,
  Plus,
  LogOut,
  Loader2
} from 'lucide-react';
import { UNIVERSITIES, Student, Review, UserRole, SUBJECTS, Grade, Quest } from './types';
import { cn } from './lib/utils';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { ParentDashboard } from './components/ParentDashboard';
import { Reviews } from './components/Reviews';
import { NotificationCenter, Notification } from './components/NotificationCenter';
import { AuthPage, useAuth } from './components/Auth';
import { AITutor } from './components/AITutor';
import { auth, db } from './lib/firebase';
import { signOut } from 'firebase/auth';
import { Language, translations } from './i18n';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  setDoc, 
  addDoc, 
  orderBy, 
  updateDoc, 
  increment,
  getDoc,
  getDocs,
  where,
  limit
} from 'firebase/firestore';

export default function App() {
  const { user, userData, loading: authLoading } = useAuth();
  const [lang, setLang] = useState<Language | null>(() => {
    return localStorage.getItem('bilim-lang') as Language || null;
  });
  const [splash, setSplash] = useState(true);
  const [student, setStudent] = useState<Student | null>(null);

  const t = lang ? translations[lang] : translations.ru;

  const selectLanguage = (l: Language) => {
    setLang(l);
    localStorage.setItem('bilim-lang', l);
  };
  
  useEffect(() => {
    if (!lang) return;
    const timer = setTimeout(() => setSplash(false), 2000);
    return () => clearTimeout(timer);
  }, [lang]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Real-time listener for reviews
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'reviews'), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const revs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
      setReviews(revs);
    });
  }, [user]);

  // Real-time listener for student data (for students and parents)
  useEffect(() => {
    if (!user || !userData) return;
    
    const resolveStudentId = async () => {
      let targetId = '';
      if (userData.role === 'student') {
        targetId = user.uid;
      } else if (userData.role === 'parent' && userData.childId) {
        // Query for student with matching login
        const q = query(collection(db, 'users'), where('login', '==', userData.childId), where('role', '==', 'student'), limit(1));
        const snap = await getDocs(q);
        if (!snap.empty) {
          targetId = snap.docs[0].id;
        } else {
          return;
        }
      } else {
        return;
      }

      // Listen to stats
      const statsUnsub = onSnapshot(doc(db, 'users', targetId, 'stats', 'main'), (snap) => {
        if (snap.exists()) {
          const stats = snap.data();
          getDoc(doc(db, 'users', targetId)).then(userSnap => {
            if (userSnap.exists()) {
              const uData = userSnap.data();
              setStudent(prev => ({
                ...(prev || {} as Student),
                ...stats,
                id: targetId,
                name: uData.name || 'Пользователь',
                schoolId: uData.schoolId || 'school-123',
                schoolName: uData.schoolName || 'Школа-лицей №61',
                quests: prev?.quests || [],
                grades: prev?.grades || []
              } as Student));
            }
          });
        } else if (userData.role === 'student' && targetId === user.uid) {
          // Safety net: initialize stats if missing
          setDoc(doc(db, 'users', targetId, 'stats', 'main'), {
            gpa: 0,
            totalPoints: 0,
            attendance: 100,
            ortScore: 0,
            class: '10-А',
            level: 1,
            xp: 0
          });
        }
      });

      // Listen to grades
      const gradesUnsub = onSnapshot(query(collection(db, 'users', targetId, 'grades'), orderBy('date', 'desc')), (snap) => {
        const grades = snap.docs.map(doc => doc.data() as Grade);
        setStudent(prev => prev ? { ...prev, grades } : null);
      });

      // Listen to quests
      const questsUnsub = onSnapshot(collection(db, 'users', targetId, 'quests'), (snap) => {
        const quests = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Quest));
        setStudent(prev => prev ? { ...prev, quests } : null);
      });

      return () => {
        statsUnsub();
        gradesUnsub();
        questsUnsub();
      };
    };

    const unsubPromise = resolveStudentId();
    return () => {
      unsubPromise.then(unsub => unsub?.());
    };
  }, [user, userData]);

  if (!lang) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="flex flex-col items-center mb-12">
            <div className="w-20 h-20 bg-black rounded-[28px] flex items-center justify-center text-white mb-6 shadow-xl">
              <GraduationCap className="w-12 h-12" />
            </div>
            <h1 className="text-2xl font-black tracking-tighter">BILIM PATH</h1>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-2">Выберите язык / Тилди тандаңыз</p>
          </div>

          <div className="grid gap-4">
            <button 
              onClick={() => selectLanguage('ru')}
              className="group relative w-full p-6 bg-slate-50 border-2 border-transparent hover:border-black rounded-3xl transition-all text-left flex items-center justify-between"
            >
              <div>
                <span className="block text-lg font-black">Русский</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Кыргызстан / РФ</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl shadow-sm group-hover:bg-black group-hover:text-white transition-colors">🇷🇺</div>
            </button>

            <button 
              onClick={() => selectLanguage('kg')}
              className="group relative w-full p-6 bg-slate-50 border-2 border-transparent hover:border-black rounded-3xl transition-all text-left flex items-center justify-between"
            >
              <div>
                <span className="block text-lg font-black">Кыргызча</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Кыргызстан</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl shadow-sm group-hover:bg-black group-hover:text-white transition-colors">🇰🇬</div>
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (splash || authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#141414] text-white">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center"
        >
          <div className="w-24 h-24 bg-white rounded-[32px] flex items-center justify-center text-black mb-6 shadow-2xl shadow-emerald-500/20">
            <GraduationCap className="w-14 h-14" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter mb-2">{t.appName}</h1>
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{t.loading}</span>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!user || !userData) {
    return <AuthPage lang={lang} />;
  }

  const handleAddGrade = async (studentId: string, subject: string, value: number) => {
    if (!user) return;
    const points = value * 10;
    const date = new Date().toISOString();
    
    try {
      await addDoc(collection(db, 'users', studentId, 'grades'), {
        subject,
        value,
        date,
        points,
        teacherId: user.uid,
        teacherName: userData.name
      });

      // Update student stats atomically
      const statsRef = doc(db, 'users', studentId, 'stats', 'main');
      const statsSnap = await getDoc(statsRef);
      const gradesSnap = await getDocs(collection(db, 'users', studentId, 'grades'));
      const allGrades = gradesSnap.docs.map(doc => doc.data().value as number);
      
      const newGpa = allGrades.length > 0 
        ? Number((allGrades.reduce((a, b) => a + b, 0) / allGrades.length).toFixed(2)) 
        : value;

      if (statsSnap.exists()) {
         await updateDoc(statsRef, {
           totalPoints: increment(points),
           gpa: newGpa
         });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddReview = async (review: Review) => {
    try {
      await addDoc(collection(db, 'reviews'), {
        ...review,
        authorId: user.uid,
        authorName: userData.name,
        date: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSignOut = () => signOut(auth);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#1A1A1A] font-sans selection:bg-emerald-100 selection:text-emerald-900 border-x border-slate-100 max-w-[1600px] mx-auto">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-[#F0F0F0] px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#141414] rounded-xl flex items-center justify-center text-white shadow-xl shadow-black/10">
                <GraduationCap className="w-6 h-6" />
              </div>
              <span className="text-xl font-black tracking-tighter hidden sm:block">BILIM PATH</span>
            </div>

            <div className="hidden lg:flex items-center bg-[#F5F5F3] p-1 rounded-xl">
               <div className="px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-r border-slate-200">
                  {userData?.role === 'teacher' ? (lang === 'kg' ? 'Мугалим' : 'Учитель') : userData?.role === 'parent' ? (lang === 'kg' ? 'Ата-эне' : 'Родитель') : (lang === 'kg' ? 'Окуучу' : 'Ученик')}
               </div>
               <button onClick={handleSignOut} className="p-2 hover:text-rose-500 transition-colors flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-4">
                 <LogOut className="w-3.5 h-3.5" /> {t.logout}
               </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {userData?.role === 'student' && student && (
              <motion.div 
                layout
                className="hidden md:flex items-center gap-3 px-5 py-2.5 bg-emerald-50 rounded-2xl border border-emerald-100 shadow-sm"
              >
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest opacity-60">Баллы</span>
                <AnimatePresence mode="popLayout">
                  <motion.span 
                    key={student.totalPoints}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="text-emerald-600 font-black tabular-nums text-lg"
                  >
                    {student.totalPoints.toLocaleString()}
                  </motion.span>
                </AnimatePresence>
              </motion.div>
            )}
            
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 hover:bg-slate-100 rounded-xl transition-colors bg-white border border-slate-100"
              >
                <Bell className="w-5 h-5 text-slate-400" />
                {notifications.filter(n=>!n.read).length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
                )}
              </button>
              <AnimatePresence>
                {showNotifications && (
                  <NotificationCenter 
                    notifications={notifications} 
                    onClose={() => setShowNotifications(false)} 
                    onMarkAsRead={() => {}}
                  />
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-3 pl-2 sm:border-l border-slate-100 sm:ml-2">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-black leading-tight text-slate-900">{userData?.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{userData?.schoolName || (lang === 'kg' ? 'Мектеп №61' : 'Школа №61')}</p>
                </div>
              <div className="w-10 h-10 rounded-xl bg-slate-900 border-2 border-white shadow-lg overflow-hidden shrink-0">
                 <img src={`https://picsum.photos/seed/${user.uid}/200`} className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8 min-h-[calc(100vh-140px)]">
        <AnimatePresence mode="wait">
          {userData?.role === 'student' && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {!student ? (
                <div className="flex flex-col items-center justify-center py-40 text-slate-400 gap-4 bg-white rounded-[40px] border border-slate-100 shadow-sm">
                   <Loader2 className="w-10 h-10 animate-spin text-black" />
                   <div className="text-center">
                     <p className="font-black text-slate-900 uppercase tracking-widest text-[10px]">Инициализация Bilim Path</p>
                     <p className="text-[9px] mt-1">Подключаемся к защищенному каналу данных...</p>
                   </div>
                </div>
              ) : (
                <>
                  {activeTab === 'dashboard' && <StudentDashboard student={student} reviews={reviews} onAddReview={handleAddReview} lang={lang || 'ru'} />}
                  {activeTab === 'grades' && (
                    <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0F0]">
                       <h2 className="text-2xl font-black mb-8">{lang === 'kg' ? 'Толук күндөлүк' : 'Подробный дневник'}</h2>
                       <div className="space-y-4">
                          {student.grades.length === 0 && (
                            <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-[32px]">
                               <p className="text-slate-400 font-medium">{lang === 'kg' ? 'Баалар азырынча жок. Мугалимден биринчи бааны коюуну сураныңыз!' : 'Оценок пока нет. Попросите учителя выставить первую оценку!'}</p>
                            </div>
                          )}
                          {student.grades.map((g, i) => (
                            <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100">
                              <div>
                                <p className="font-bold text-lg">{g.subject}</p>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{new Date(g.date).toLocaleDateString()}</p>
                              </div>
                              <div className="flex items-center gap-6">
                                <span className="text-[10px] font-black text-emerald-600 bg-emerald-100 px-3 py-1.5 rounded-full">+{g.points} PTS</span>
                                <span className={cn("text-4xl font-black", g.value >= 4 ? "text-emerald-600" : "text-amber-600")}>{g.value}</span>
                              </div>
                            </div>
                          ))}
                       </div>
                    </div>
                  )}
                  {activeTab === 'reviews' && <Reviews student={student} reviews={reviews} onAddReview={handleAddReview} />}
                  {activeTab === 'global' && (
                    <div className="space-y-8">
                       <div className="bg-black text-white p-12 rounded-[40px] relative overflow-hidden">
                          <div className="relative z-10 max-w-2xl">
                            <h2 className="text-4xl font-black mb-6 leading-tight">{lang === 'kg' ? 'Дүйнөлүк мүмкүнчүлүктөр' : 'Мировые возможности'}</h2>
                            <p className="text-lg opacity-80 mb-8 font-medium">{lang === 'kg' ? 'Биз дүйнөдөгү эң мыкты ЖОЖдорду тандоо үчүн маалыматыңызды реалдуу убакыт режиминде талдайбыз.' : 'Мы анализируем ваши данные в реальном времени, чтобы подобрать лучшие вузы мира.'}</p>
                          </div>
                          <Globe className="absolute -bottom-20 -right-20 w-80 h-80 opacity-10 text-emerald-400" />
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {UNIVERSITIES.map(uni => {
                            const score = (student.gpa / 5) * 100;
                            return (
                              <div key={uni.id} className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
                                 <div className="absolute top-0 right-0 p-8">
                                    <span className="text-3xl font-black text-emerald-600 opacity-20 group-hover:opacity-100 transition-opacity">{Math.round(score)}%</span>
                                 </div>
                                 <h3 className="text-xl font-black mb-2">{uni.name}</h3>
                                 <p className="text-sm text-slate-500 mb-6">{uni.direction}</p>
                                 <div className="flex gap-2">
                                    <span className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-bold uppercase tracking-widest">{uni.costValue}</span>
                                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold uppercase tracking-widest">Match</span>
                                 </div>
                              </div>
                            );
                          })}
                       </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}
          {userData?.role === 'teacher' && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              {activeTab === 'dashboard' && <TeacherDashboard onAddGrade={handleAddGrade} lang={lang || 'ru'} />}
              {activeTab === 'reviews' && (
                <Reviews 
                  student={{ ...userData, id: user?.uid, schoolId: 'school-123', schoolName: 'Школа №61' } as any} 
                  reviews={reviews} 
                  onAddReview={handleAddReview} 
                />
              )}
              {(activeTab === 'grades' || activeTab === 'global') && (
                <div className="py-20 text-center bg-white rounded-[32px] border border-slate-100">
                  <p className="text-slate-400 italic">Этот раздел доступен только ученикам</p>
                </div>
              )}
            </motion.div>
          )}
          {userData?.role === 'parent' && student && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              {activeTab === 'dashboard' && <ParentDashboard student={student} reviews={reviews} lang={lang || 'ru'} />}
              {activeTab === 'reviews' && <Reviews student={student} reviews={reviews} onAddReview={handleAddReview} />}
              {(activeTab === 'grades' || activeTab === 'global') && (
                <div className="py-20 text-center bg-white rounded-[32px] border border-slate-100">
                  <p className="text-slate-400 italic">Сводная информация доступна в Дашборде</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black/90 backdrop-blur-xl rounded-[32px] px-8 py-5 flex justify-around items-center z-50 gap-8 shadow-2xl shadow-black/20 border border-white/10 md:min-w-[400px]">
        <MobileNavIcon active={activeTab === 'dashboard'} icon={<LayoutDashboard />} label={t.dashboard} onClick={() => setActiveTab('dashboard')} />
        <MobileNavIcon active={activeTab === 'grades'} icon={<ClipboardList />} label={t.grades} onClick={() => setActiveTab('grades')} />
        <MobileNavIcon active={activeTab === 'global'} icon={<Globe />} label={lang === 'kg' ? 'ВУЗдор' : 'ВУЗы'} onClick={() => setActiveTab('global')} />
        <MobileNavIcon active={activeTab === 'reviews'} icon={<MessageSquare />} label={t.reviews} onClick={() => setActiveTab('reviews')} />
      </nav>

      {userData?.role === 'student' && lang && (
        <AITutor lang={lang} studentContext={`Name: ${userData.name}, GPA: ${student?.gpa || 0}, Level: ${student?.level || 1}`} />
      )}
    </div>
  );
}

function MobileNavIcon({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn("flex flex-col items-center gap-1.5 transition-all", active ? "text-emerald-400 scale-110" : "text-white/40 hover:text-white/60")}>
      {React.cloneElement(icon as React.ReactElement, { className: "w-6 h-6" })}
      <span className={cn("text-[9px] font-black uppercase tracking-widest", active ? "opacity-100" : "opacity-0")}>{label}</span>
    </button>
  );
}
