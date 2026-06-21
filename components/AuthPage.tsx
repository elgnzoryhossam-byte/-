
import React, { useState } from 'react';
import { User } from '../types';
import { storage } from '../services/storage';
import { Mail, Lock, User as UserIcon, Facebook, Twitter } from 'lucide-react';

interface AuthPageProps {
  onLogin: (user: User) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const users = await storage.getUsers();

      if (isLogin) {
        const user = users.find(u => u.email === email);
        // التحقق من البريد وكلمة المرور
        if (user && user.password === password) {
          onLogin(user);
        } else {
          setError('بيانات الدخول غير صحيحة (تأكد من البريد وكلمة المرور)');
        }
      } else {
        const exists = users.find(u => u.email === email);
        if (exists) {
          setError('هذا البريد الإلكتروني مسجل بالفعل');
          return;
        }

        const newUser: User = {
          id: crypto.randomUUID(),
          email,
          name,
          password, // حفظ كلمة المرور للحساب الجديد
          role: 'USER',
          isApproved: true
        };

        await storage.saveUser(newUser);
        onLogin(newUser);
      }
    } catch (err) {
      setError('حدث خطأ أثناء الاتصال بقاعدة البيانات');
      console.error(err);
    }
  };

  const inputClass = "w-full pr-10 pl-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-right";
  const iconClass = "absolute right-3 top-3.5 text-gray-400";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      {/* طبقة تظليل خلفية مخصصة لصفحة الدخول */}
      <div className="absolute inset-0 z-0 bg-blue-900/40 backdrop-blur-[2px]"></div>
      
      <div className="bg-white/95 backdrop-blur-md rounded-[2.5rem] shadow-2xl overflow-hidden w-full max-w-md relative z-10 border border-white/20 text-right" dir="rtl">
        <div className="p-8">
          <div className="text-center mb-6">
            <div className="inline-block p-4 bg-white rounded-3xl shadow-sm mb-4 border border-gray-100">
               <img src="logo.png" alt="Logo" className="h-24 w-auto object-contain" />
            </div>
            <h1 className="text-2xl font-black text-blue-900 mb-1">منصة مقترحات المخازن</h1>
            <p className="text-gray-500 text-sm font-semibold">{isLogin ? 'أهلاً بك مجدداً في عائلة العربي' : 'انضم إلينا وشاركنا أفكارك'}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl border border-red-100 text-center font-bold">
                {error}
              </div>
            )}

            {!isLogin && (
              <div className="relative">
                <UserIcon className={iconClass} size={20} />
                <input
                  type="text"
                  placeholder="الاسم بالكامل"
                  className={inputClass}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="relative">
              <Mail className={iconClass} size={20} />
              <input
                type="email"
                placeholder="البريد الإلكتروني"
                className={inputClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="relative">
              <Lock className={iconClass} size={20} />
              <input
                type="password"
                placeholder="كلمة المرور"
                className={inputClass}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-lg active:scale-95 text-lg"
            >
              {isLogin ? 'تسجيل الدخول' : 'إنشاء حساب'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm">
            {isLogin ? (
              <p className="text-gray-600">ليس لديك حساب؟ <button onClick={() => setIsLogin(false)} className="text-blue-700 font-black hover:underline">سجل الآن</button></p>
            ) : (
              <p className="text-gray-600">لديك حساب؟ <button onClick={() => setIsLogin(true)} className="text-blue-700 font-black hover:underline">سجل دخولك</button></p>
            )}
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-100">
             <div className="grid grid-cols-2 gap-3 mb-3">
               <button className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 flex items-center justify-center gap-2 text-xs font-bold transition-colors">
                 <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google" className="w-4 h-4" />
                 Google
               </button>
               <button className="p-2.5 border border-gray-200 rounded-xl hover:bg-blue-50 flex items-center justify-center gap-2 text-xs font-bold transition-colors text-blue-700">
                 <Facebook size={16} fill="currentColor" />
                 Facebook
               </button>
             </div>
             <div className="flex justify-center gap-4">
                <button className="text-gray-400 hover:text-blue-400 transition-colors"><Twitter size={18} fill="currentColor" /></button>
                <button className="text-gray-400 hover:text-red-500 transition-colors">
                  <img src="https://www.svgrepo.com/show/355325/yahoo.svg" alt="Yahoo" className="w-5 h-5 opacity-60" />
                </button>
             </div>
          </div>
        </div>
        <div className="bg-blue-900 py-3 text-center">
           <span className="text-[10px] text-blue-200 font-bold tracking-widest uppercase">E L A R A B Y  -  S I N C E  1 9 6 4</span>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
