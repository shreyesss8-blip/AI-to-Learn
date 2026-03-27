import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginProps {
  onLogin: (name?: string, email?: string, dyslexiaOn?: boolean, adhdOn?: boolean, isNewAccount?: boolean) => void;
}

type AuthMode = 'login' | 'signup' | 'forgot';

export default function Login({ onLogin }: LoginProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [dyslexiaOn, setDyslexiaOn] = useState(false);
  const [adhdOn, setAdhdOn] = useState(false);

  // --- Signup form state ---
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupDone, setSignupDone] = useState(false);

  // --- Forgot password state ---
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const containerFont = dyslexiaOn ? 'font-sans' : 'font-display';
  const highContrast = adhdOn ? 'bg-yellow-50' : 'bg-background-light';

  return (
    <div className={`min-h-screen flex flex-col ${containerFont} ${highContrast}`}>
      <header className="w-full px-6 md:px-12 py-6 flex items-center justify-between border-b border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-lg text-white">
            <span className="material-symbols-outlined text-2xl">neurology</span>
          </div>
          <h2 className="text-primary text-xl font-bold tracking-tight">Neuro-Adaptive</h2>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <a href="#" className="text-slate-600 hover:text-primary font-medium transition-colors">Research</a>
          <a href="#" className="text-slate-600 hover:text-primary font-medium transition-colors">Resources</a>
          <button className="bg-primary/10 text-primary px-6 py-2.5 rounded-lg font-semibold hover:bg-primary/20 transition-all">Support</button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] -z-10"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] -z-10"></div>

        <div className="w-full max-w-[480px] z-10">
          <AnimatePresence mode="wait">

            {/* ===== LOGIN ===== */}
            {mode === 'login' && (
              <motion.div key="login" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
                <div className="bg-white rounded-2xl p-8 md:p-10 mb-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                  <div className="mb-8">
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Welcome Back</h1>
                    <p className="text-slate-500 font-medium">Enter your credentials to access your personalized learning space.</p>
                  </div>
                  <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); onLogin('Alex Johnson', 'scholar@neuro.edu', dyslexiaOn, adhdOn, false); }}>
                    <div className="space-y-2">
                      <label className="text-slate-700 font-bold text-sm block ml-1">Email</label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">mail</span>
                        <input type="email" className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="name@example.com" defaultValue="scholar@neuro.edu" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center px-1">
                        <label className="text-slate-700 font-bold text-sm">Password</label>
                        <button type="button" onClick={() => setMode('forgot')} className="text-primary text-sm font-semibold hover:underline">Forgot Password?</button>
                      </div>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">lock</span>
                        <input type={showPassword ? 'text' : 'password'} className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="••••••••" defaultValue="password123" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                          <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                        </button>
                      </div>
                    </div>
                    <div className="pt-2">
                      <button type="submit" className="w-full bg-primary text-white py-4 px-6 rounded-xl font-bold text-lg shadow-[0_4px_0_0_#0d1e63] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#0d1e63] active:translate-y-[4px] active:shadow-none transition-all duration-75">
                        Login to Dashboard
                      </button>
                    </div>
                  </form>
                  <div className="mt-8 pt-8 border-t border-slate-100 flex flex-col items-center gap-4">
                    <p className="text-slate-500">Don't have an account yet?</p>
                    <button onClick={() => setMode('signup')} className="w-full py-3 px-6 rounded-xl border-2 border-primary/20 text-primary font-bold hover:bg-primary/5 transition-colors">
                      Create Student Account
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ===== FORGOT PASSWORD ===== */}
            {mode === 'forgot' && (
              <motion.div key="forgot" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
                <div className="bg-white rounded-2xl p-8 md:p-10 mb-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                  <button onClick={() => { setMode('login'); setForgotSent(false); setForgotEmail(''); }} className="flex items-center gap-1 text-slate-500 hover:text-primary mb-6 text-sm font-semibold transition-colors">
                    <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Login
                  </button>
                  <div className="mb-8">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                      <span className="material-symbols-outlined text-3xl text-primary">lock_reset</span>
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Reset Password</h1>
                    <p className="text-slate-500">Enter your email and we'll send you a link to reset your password.</p>
                  </div>
                  <AnimatePresence mode="wait">
                    {!forgotSent ? (
                      <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (forgotEmail) setForgotSent(true); }}>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">mail</span>
                          <input type="email" required value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="name@example.com" />
                        </div>
                        <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-[0_4px_0_0_#0d1e63] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#0d1e63] active:translate-y-[4px] active:shadow-none transition-all duration-75">
                          Send Reset Link
                        </button>
                      </motion.form>
                    ) : (
                      <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="material-symbols-outlined text-3xl text-green-600">mark_email_read</span>
                        </div>
                        <h3 className="font-bold text-lg text-slate-900 mb-1">Check your inbox!</h3>
                        <p className="text-slate-500 text-sm">We sent a reset link to <span className="font-bold text-primary">{forgotEmail}</span>. It expires in 30 minutes.</p>
                        <button onClick={() => { setMode('login'); setForgotSent(false); setForgotEmail(''); }} className="mt-6 text-primary font-semibold hover:underline text-sm">Return to Login</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* ===== SIGNUP ===== */}
            {mode === 'signup' && (
              <motion.div key="signup" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
                <div className="bg-white rounded-2xl p-8 md:p-10 mb-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                  <button onClick={() => { setMode('login'); setSignupDone(false); }} className="flex items-center gap-1 text-slate-500 hover:text-primary mb-6 text-sm font-semibold transition-colors">
                    <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Login
                  </button>
                  <div className="mb-8">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                      <span className="material-symbols-outlined text-3xl text-primary">school</span>
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Create Account</h1>
                    <p className="text-slate-500">Join thousands of students with your personalized neuro-adaptive profile.</p>
                  </div>
                  <AnimatePresence mode="wait">
                    {!signupDone ? (
                      <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (signupName && signupEmail && signupPassword) setSignupDone(true); }}>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">person</span>
                          <input type="text" required value={signupName} onChange={e => setSignupName(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="Full Name" />
                        </div>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">mail</span>
                          <input type="email" required value={signupEmail} onChange={e => setSignupEmail(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="name@example.com" />
                        </div>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">lock</span>
                          <input type={showPassword ? 'text' : 'password'} required value={signupPassword} onChange={e => setSignupPassword(e.target.value)} minLength={6} className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="Create password (min 6 chars)" />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                            <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                          </button>
                        </div>
                        <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-[0_4px_0_0_#0d1e63] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#0d1e63] active:translate-y-[4px] active:shadow-none transition-all duration-75">
                          Create My Account
                        </button>
                      </motion.form>
                    ) : (
                      <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="material-symbols-outlined text-3xl text-green-600">celebration</span>
                        </div>
                        <h3 className="font-bold text-lg text-slate-900 mb-1">Account Created! 🎉</h3>
                        <p className="text-slate-500 text-sm">Welcome, <span className="font-bold text-primary">{signupName}</span>! Your neuro-adaptive profile has been configured.</p>
                        <button onClick={() => onLogin(signupName, signupEmail, dyslexiaOn, adhdOn, true)} className="mt-6 w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors">Go to Dashboard</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Accessibility Quick-Adjust (shown on all auth modes) */}
          <div className="bg-white/80 border border-slate-200 rounded-2xl p-6 shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary">accessibility_new</span>
              <h3 className="font-bold text-slate-800">Accessibility Quick-Adjust</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setDyslexiaOn(!dyslexiaOn)}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg border transition-all group ${dyslexiaOn ? 'border-primary bg-primary/5 text-primary' : 'bg-white border-slate-200 hover:border-primary/50'}`}
              >
                <span className={`material-symbols-outlined transition-colors ${dyslexiaOn ? 'text-primary' : 'text-slate-400 group-hover:text-primary'}`}>font_download</span>
                <span className={`text-sm font-bold ${dyslexiaOn ? 'text-primary' : 'text-slate-600'}`}>Dyslexia Font</span>
                {dyslexiaOn && <span className="material-symbols-outlined text-xs text-primary">check_circle</span>}
              </button>
              <button
                onClick={() => setAdhdOn(!adhdOn)}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg border transition-all group ${adhdOn ? 'border-primary bg-primary/5 text-primary' : 'bg-white border-slate-200 hover:border-primary/50'}`}
              >
                <span className={`material-symbols-outlined transition-colors ${adhdOn ? 'text-primary' : 'text-slate-400 group-hover:text-primary'}`}>view_agenda</span>
                <span className={`text-sm font-bold ${adhdOn ? 'text-primary' : 'text-slate-600'}`}>ADHD Mode</span>
                {adhdOn && <span className="material-symbols-outlined text-xs text-primary">check_circle</span>}
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-4 text-center italic">Adjust UI settings before logging in for a better experience.</p>
          </div>
        </div>
      </main>

      <footer className="p-8 text-center bg-white border-t border-slate-200 z-10">
        <p className="text-slate-400 text-sm">© 2026 Neuro-Adaptive Learning Systems. Designed for every mind.</p>
      </footer>
    </div>
  );
}
