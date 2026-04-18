import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc, addDoc, collection } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserRole } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, UserPlus, LogOut, Loader2, Sparkles, GraduationCap } from 'lucide-react';
import { Language, translations } from '../i18n';

export function useAuth() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const docRef = doc(db, 'users', u.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });
  }, []);

  return { user, userData, loading };
}

export function AuthPage({ lang }: { lang: Language }) {
  const [isLogin, setIsLogin] = useState(true);
  const t = translations[lang];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [childId, setChildId] = useState(''); // Added for parents
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Convert simple login to fake email format for Firebase
    const normalizedEmail = email.includes('@') ? email : `${email.trim().toLowerCase()}@bilim.kg`;

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, normalizedEmail, password);
      } else {
        const { user } = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        
        // Find child if parent
        let linkedChildId = '';
        if (role === 'parent' && childId) {
          // In a real app we'd verify child exists, for hackathon we just trust the input
          linkedChildId = childId.toLowerCase().includes('@') ? childId.split('@')[0] : childId;
          // Note: Actual linking would technically need the UID, but for this demo 
          // we are roughly using the 'login' as the ID in many places.
        }

        await setDoc(doc(db, 'users', user.uid), {
          userId: user.uid,
          name,
          role,
          email: normalizedEmail,
          login: email.trim().toLowerCase(), // Saved for parent/teacher lookups
          childId: linkedChildId,
          createdAt: new Date().toISOString()
        });
        
        // Initialize stats for student
        if (role === 'student') {
          await setDoc(doc(db, 'users', user.uid, 'stats', 'main'), {
            gpa: 0,
            totalPoints: 0,
            attendance: 100,
            ortScore: 0,
            class: '10-А',
            level: 1,
            xp: 0
          });

          // Add a welcome quest
          await addDoc(collection(db, 'users', user.uid, 'quests'), {
            title: 'Первый вход в Bilim Path',
            reward: 50,
            completed: true,
            icon: 'award',
            category: 'achievement',
            date: new Date().toISOString()
          });
        }
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('Ошибка: В консоли Firebase не включен метод "Email/Password".');
      } else if (err.code === 'auth/invalid-email') {
        setError('Используйте только латиницу и цифры для логина.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#FAFAFA]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[40px] p-8 md:p-12 shadow-2xl shadow-black/5 border border-slate-100"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#141414] rounded-2xl flex items-center justify-center text-white shadow-xl mb-4">
            <GraduationCap className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black mb-1">{t.appName}</h1>
          <p className="text-slate-400 text-sm font-medium">{t.welcome}</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-2xl mb-8">
          <button 
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${isLogin ? 'bg-white shadow-sm text-black' : 'text-slate-500'}`}
          >
            {t.login}
          </button>
          <button 
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${!isLogin ? 'bg-white shadow-sm text-black' : 'text-slate-500'}`}
          >
            {t.register}
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{lang === 'kg' ? 'Аты-жөнү' : 'Имя'}</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-black transition-all"
                  placeholder={lang === 'kg' ? 'Иван Иванов' : 'Иван Иванов'}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{lang === 'kg' ? 'Ролу' : 'Роль'}</label>
                <select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-black transition-all appearance-none"
                >
                  <option value="student">{lang === 'kg' ? 'Окуучу' : 'Ученик'}</option>
                  <option value="teacher">{lang === 'kg' ? 'Мугалим' : 'Учитель'}</option>
                  <option value="parent">{lang === 'kg' ? 'Ата-эне' : 'Родитель'}</option>
                </select>
              </div>

              {role === 'parent' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-1"
                >
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 text-emerald-600">ID вашего ребенка</label>
                  <input 
                    type="text" 
                    value={childId} 
                    onChange={(e) => setChildId(e.target.value)} 
                    className="w-full p-4 bg-emerald-50 border border-emerald-100 rounded-2xl outline-none focus:border-emerald-500 transition-all"
                    placeholder="Введите логин ребенка"
                    required={role === 'parent'}
                  />
                  <p className="text-[9px] text-slate-400 ml-1">Введите логин, который ребенок использует для входа.</p>
                </motion.div>
              )}
            </div>
          )}

          <div className="space-y-1">
            <div className="flex justify-between items-end">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">ID / Login</label>
              <span className="text-[9px] font-black text-rose-500 uppercase tracking-tight mb-1">{lang === 'kg' ? 'Логинди тандаңыз' : 'Без реальной почты!'}</span>
            </div>
            <input 
              type="text" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-black transition-all"
              placeholder={lang === 'kg' ? 'Мисалы: aibek_2024' : 'Например: aibek_2024'}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t.password}</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-black transition-all"
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="text-rose-500 text-[10px] font-bold text-center uppercase tracking-wider">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-5 bg-black text-white rounded-3xl font-bold mt-4 flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-black/10 active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />)}
            {isLogin ? t.login : t.register}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-100 text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{t.howToInstall}</p>
          <div className="flex justify-center gap-4 text-slate-500">
             <div className="flex flex-col items-center gap-1">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-black">⋮</div>
                <span className="text-[8px] font-bold">Android (Chrome)</span>
             </div>
             <div className="flex flex-col items-center gap-1">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs">⎋</div>
                <span className="text-[8px] font-bold">iOS (Safari)</span>
             </div>
          </div>
          <p className="text-[9px] mt-3 leading-relaxed">{lang === 'kg' ? 'Браузер менюсун басып,' : 'Нажмите на меню браузера и выберите'} <br/><span className="text-black font-black uppercase tracking-tighter">"{lang === 'kg' ? 'Башкы экранга кошуу' : 'Добавить на главный экран'}"</span></p>
        </div>
      </motion.div>
    </div>
  );
}
