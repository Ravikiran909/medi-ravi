import React, { useState } from 'react';
import { User } from '../types';
import { Shield, Activity, User as UserIcon, Lock, HeartHandshake, Eye, EyeOff } from 'lucide-react';

interface AuthPageProps {
  onLogin: (user: User) => void;
  isDarkMode: boolean;
}

export default function AuthPage({ onLogin, isDarkMode }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('dr.kiran.m@medenhance.ai');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('Dr. Kiran M. Ravi');
  const [hospital, setHospital] = useState('St. Mary Medical Center, Dept. of Radiology');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePresetLogin = () => {
    setEmail('dr.kiran.m@medenhance.ai');
    setPassword('password123');
    onLogin({
      email: 'dr.kiran.m@medenhance.ai',
      name: 'Dr. Kiran M. Ravi',
      role: 'Consultant Radiologist',
      hospital: 'St. Mary Medical Center, Dept. of Radiology',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please fill in all credentials.');
      return;
    }

    if (!isLogin && !name) {
      setError('Please provide your full clinical name.');
      return;
    }

    // Since Firebase was declined, we store and validate accounts in localStorage
    const usersJson = localStorage.getItem('medenhance_users') || '[]';
    const users = JSON.parse(usersJson);

    if (isLogin) {
      // Look up user
      if (email === 'dr.kiran.m@medenhance.ai' && password === 'password123') {
        onLogin({
          email,
          name: 'Dr. Kiran M. Ravi',
          role: 'Consultant Radiologist',
          hospital: 'St. Mary Medical Center, Dept. of Radiology',
        });
        return;
      }

      const existingUser = users.find((u: any) => u.email === email && u.password === password);
      if (existingUser) {
        onLogin({
          email: existingUser.email,
          name: existingUser.name,
          role: 'Medical Imaging Specialist',
          hospital: existingUser.hospital || 'General Clinic',
        });
      } else {
        setError('Invalid medical credentials. Use the Demo Doctor Account to test instantly.');
      }
    } else {
      // Sign up
      const userExists = users.some((u: any) => u.email === email) || email === 'dr.kiran.m@medenhance.ai';
      if (userExists) {
        setError('This email is already registered in our medical staff database.');
        return;
      }

      const newUser = { email, password, name, hospital };
      users.push(newUser);
      localStorage.setItem('medenhance_users', JSON.stringify(users));

      setSuccess('Medical credential successfully registered! Please log in.');
      setIsLogin(true);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col justify-center items-center px-4 transition-colors duration-300 ${isDarkMode ? 'bg-[#0f1322] text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>
      
      {/* Top Banner / Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-[#0284c7] rounded-xl text-white shadow-md animate-pulse">
          <Activity className="w-8 h-8" id="logo-icon" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[#0284c7] dark:text-[#38bdf8]">
            MedEnhance AI
          </h1>
          <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Clinical Diagnostic Support & Image Refinement
          </p>
        </div>
      </div>

      {/* Main card */}
      <div className={`w-full max-w-md p-8 rounded-2xl shadow-xl transition-all border duration-300 ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60 shadow-slate-950/40' : 'bg-white border-[#e2e8f0] shadow-sm'}`} id="auth-card">
        
        <div className="text-center mb-6">
          <h2 className="text-lg font-bold text-[#0f172a] dark:text-slate-150">
            {isLogin ? 'Secure Practitioner Sign-In' : 'Register Clinical Account'}
          </h2>
          <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-400' : 'text-[#64748b]'}`}>
            {isLogin ? 'Access your clinical imaging dashboard' : 'Create an account for your radiological department'}
          </p>
        </div>

        {error && (
          <div className={`mb-4 p-3 border rounded-lg text-xs flex items-center gap-2 ${isDarkMode ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-red-50 border-red-200 text-red-650 font-medium'}`} id="auth-error">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        {success && (
          <div className={`mb-4 p-3 border rounded-lg text-xs flex items-center gap-2 ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600 font-medium'}`} id="auth-success">
            <span className="font-bold">Success:</span> {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-slate-400 mb-1.5">
                  Full Clinical Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Jane Doe"
                    className={`w-full pl-10 pr-4 py-2 text-sm rounded-lg border outline-none transition-all ${isDarkMode ? 'bg-slate-800/80 border-slate-700 text-white focus:border-[#0284c7]' : 'bg-white border-[#e2e8f0] text-[#0f172a] focus:border-[#0284c7] focus:ring-1 focus:ring-[#0284c7]'}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-slate-400 mb-1.5">
                  Medical Institution / Department
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={hospital}
                    onChange={(e) => setHospital(e.target.value)}
                    placeholder="e.g. Memorial Hospital, Dept. of Cardiology"
                    className={`w-full pl-10 pr-4 py-2 text-sm rounded-lg border outline-none transition-all ${isDarkMode ? 'bg-slate-800/80 border-slate-700 text-white focus:border-[#0284c7]' : 'bg-white border-[#e2e8f0] text-[#0f172a] focus:border-[#0284c7] focus:ring-1 focus:ring-[#0284c7]'}`}
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-slate-400 mb-1.5">
              Institutional Email
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="physician@hospital.org"
                className={`w-full pl-10 pr-4 py-2 text-sm rounded-lg border outline-none transition-all ${isDarkMode ? 'bg-slate-800/80 border-slate-700 text-white focus:border-[#0284c7]' : 'bg-white border-[#e2e8f0] text-[#0f172a] focus:border-[#0284c7] focus:ring-1 focus:ring-[#0284c7]'}`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-slate-400 mb-1.5">
              Passphrase
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-10 pr-12 py-2 text-sm rounded-lg border outline-none transition-all ${isDarkMode ? 'bg-slate-800/80 border-slate-700 text-white focus:border-[#0284c7]' : 'bg-white border-[#e2e8f0] text-[#0f172a] focus:border-[#0284c7] focus:ring-1 focus:ring-[#0284c7]'}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                id="toggle-pass"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#0284c7] hover:bg-[#0369a1] active:bg-[#075985] text-white rounded-lg text-sm font-bold shadow-sm transition-all cursor-pointer mt-2"
            id="auth-submit-btn"
          >
            {isLogin ? 'Authenticate Credentials' : 'Create Practitioner Account'}
          </button>
        </form>

        <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-700/40 text-center space-y-4">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setSuccess('');
            }}
            className="text-xs text-[#0284c7] hover:underline cursor-pointer font-semibold"
            id="toggle-mode-btn"
          >
            {isLogin ? "Need a new institutional account? Register here" : "Already have a secure account? Sign in"}
          </button>

          {isLogin && (
            <div className={`p-4 rounded-xl text-left border ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-[#f0f9ff] border-[#bae6fd]'}`}>
              <div className="flex items-center gap-2 mb-1.5">
                <HeartHandshake className="w-4 h-4 text-[#0284c7] dark:text-cyan-400" />
                <span className="text-xs font-bold text-[#0284c7] dark:text-cyan-500">Fast Demo Access</span>
              </div>
              <p className={`text-[11px] leading-relaxed mb-3 ${isDarkMode ? 'text-slate-400' : 'text-[#334155]'}`}>
                No setup required! Instantly log in with our clinical test account to try out all AI enhancement features.
              </p>
              <button
                onClick={handlePresetLogin}
                className={`w-full py-2 border rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${isDarkMode ? 'bg-cyan-600/10 hover:bg-cyan-600/20 border-cyan-500/30 text-cyan-400' : 'bg-[#e0f2fe] hover:bg-[#bae6fd] border-[#0284c7]/20 text-[#0369a1]'}`}
                id="demo-doctor-btn"
              >
                Log In as Demo Doctor (Dr. Kiran)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Safety Notice Footer */}
      <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center max-w-sm mt-8 leading-relaxed">
        Secure transmission of clinical data is protected under 256-bit SSL. This software operates as a diagnostic assistive filter; it does not replace professional clinical decisions.
      </p>
    </div>
  );
}
