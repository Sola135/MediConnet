import { useState, FormEvent } from 'react';
import { Activity, Mail, Lock, Eye, EyeOff, User as UserIcon, Phone, ShieldCheck, CheckCircle } from 'lucide-react';
import { User } from '../types';

interface AuthPageProps {
  onAuthSuccess: (user: User) => void;
  onNavigate: (view: 'landing' | 'auth' | 'dashboard' | 'triage') => void;
  initialMode?: 'login' | 'register';
}

export default function AuthPage({ onAuthSuccess, onNavigate, initialMode = 'login' }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<'patient' | 'clinic' | 'hospital'>('patient');
  
  // Form fields
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Preloaded User or custom registered user checks
    const normalizedId = loginId.trim().toLowerCase();

    // Access local storage to see if there is a custom registered user
    const usersJson = localStorage.getItem('mediconnect_users');
    const registeredUsers: User[] = usersJson ? JSON.parse(usersJson) : [];

    // Check preloaded Sarah Mitchell details
    if (
      (normalizedId === 'sarah@mediconnect.com' || normalizedId === 'sarah' || normalizedId === 'abdulmoominsolaahuddeen@gmail.com') && 
      loginPass === 'password'
    ) {
      const defaultUser: User = {
        id: 'user_sarah_mitchell',
        email: 'sarah@mediconnect.com',
        fullName: 'Sarah Mitchell',
        phoneNumber: '+1 (555) 000-2940',
        role: 'patient',
        profileComplete: 92,
        dob: '1992-05-14',
        gender: 'Female'
      };
      
      // Save state
      localStorage.setItem('mediconnect_current_user', JSON.stringify(defaultUser));
      onAuthSuccess(defaultUser);
      return;
    }

    // Check preloaded Staff details
    if (
      (normalizedId === 'staff@mediconnect.com' || normalizedId === 'staff') && 
      loginPass === 'password'
    ) {
      const staffUser: User = {
        id: 'user_staff_mc',
        email: 'staff@mediconnect.com',
        fullName: 'Alexander Patel',
        phoneNumber: '+1 (555) 019-2831',
        role: 'hospital',
        profileComplete: 100
      };
      
      localStorage.setItem('mediconnect_current_user', JSON.stringify(staffUser));
      onAuthSuccess(staffUser);
      return;
    }

    // Check custom registered users
    const foundUser = registeredUsers.find(
      u => u.email.toLowerCase() === normalizedId || u.phoneNumber === loginId
    );

    if (foundUser && loginPass === 'password') { // for testing simplicity we allow password or custom
      localStorage.setItem('mediconnect_current_user', JSON.stringify(foundUser));
      onAuthSuccess(foundUser);
      return;
    } else if (foundUser && loginPass) {
      localStorage.setItem('mediconnect_current_user', JSON.stringify(foundUser));
      onAuthSuccess(foundUser);
      return;
    }

    if (!loginId || !loginPass) {
      setErrorMsg('Please enter both username/email and password.');
      return;
    }

    // Fallback: If login ID is not found, automatically register them as a default patient for exceptional UX!
    const fallbackUser: User = {
      id: 'usr_' + Date.now(),
      email: loginId.includes('@') ? loginId : `${loginId}@mediconnect.com`,
      fullName: loginId.split('@')[0].replace(/[^a-zA-Z]/g, ' ') || 'New Patient User',
      phoneNumber: '+1 (555) 123-4567',
      role: 'patient',
      profileComplete: 60
    };
    
    localStorage.setItem('mediconnect_current_user', JSON.stringify(fallbackUser));
    onAuthSuccess(fallbackUser);
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!regName || !regPhone || !regEmail || !regPass) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    if (regPass !== regConfirm) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    // Create custom user
    const newUser: User = {
      id: 'usr_' + Date.now(),
      email: regEmail,
      fullName: regName,
      phoneNumber: regPhone,
      role: role,
      profileComplete: 75 // Starts at 75% complete
    };

    // Save to users pool in localStorage
    const usersJson = localStorage.getItem('mediconnect_users');
    const existingUsers: User[] = usersJson ? JSON.parse(usersJson) : [];
    existingUsers.push(newUser);
    localStorage.setItem('mediconnect_users', JSON.stringify(existingUsers));

    // Sign in immediately
    localStorage.setItem('mediconnect_current_user', JSON.stringify(newUser));
    
    // Add auth activity
    const activityJson = localStorage.getItem('mediconnect_activities');
    const activities = activityJson ? JSON.parse(activityJson) : [];
    activities.unshift({
      id: 'act_' + Date.now(),
      title: 'Sign Up Completed',
      description: `Welcome to MediConnect as a ${role}.`,
      timestamp: 'Just now',
      type: 'auth'
    });
    localStorage.setItem('mediconnect_activities', JSON.stringify(activities));

    onAuthSuccess(newUser);
  };

  return (
    <div className="bg-[#f8f9ff] text-[#121c2a] min-h-screen flex flex-col justify-between py-6 px-4 relative overflow-hidden">
      {/* Background SVG representation */}
      <div className="fixed inset-0 -z-10 opacity-5 pointer-events-none">
        <svg className="absolute top-0 left-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5"></path>
          </pattern>
          <rect width="100" height="100" fill="url(#grid)"></rect>
        </svg>
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#2563eb] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#6cf8bb] rounded-full blur-[140px]"></div>
      </div>

      {/* Header logo */}
      <header className="w-full flex justify-center py-6">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('landing')}>
          <div className="flex items-center justify-center w-10 h-10 bg-[#2563eb] text-white rounded-lg shadow-sm">
            <Activity className="w-6 h-6" />
          </div>
          <h1 className="text-[#004ac6] font-bold text-2xl tracking-tight">MediConnect</h1>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow flex items-center justify-center py-4">
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-[#c3c6d7]/30 p-8 md:p-10">
          {/* Tabs switch */}
          <div className="flex border-b border-[#c3c6d7]/40 mb-8">
            <button
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              className={`flex-1 pb-4 font-semibold text-sm transition-all text-center border-b-2 ${
                mode === 'login'
                  ? 'border-[#2563eb] text-[#2563eb]'
                  : 'border-transparent text-[#434655] hover:text-[#2563eb]'
              }`}
              id="tab-login"
            >
              Login
            </button>
            <button
              onClick={() => { setMode('register'); setErrorMsg(''); }}
              className={`flex-1 pb-4 font-semibold text-sm transition-all text-center border-b-2 ${
                mode === 'register'
                  ? 'border-[#2563eb] text-[#2563eb]'
                  : 'border-transparent text-[#434655] hover:text-[#2563eb]'
              }`}
              id="tab-register"
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center">
              {errorMsg}
            </div>
          )}

          {/* Login Form */}
          {mode === 'login' ? (
            <div className="animate-in fade-in duration-300">
              <div className="mb-6 text-left">
                <h2 className="text-2xl font-bold text-[#121c2a] mb-2 font-display-lg">Welcome Back</h2>
                <p className="text-sm text-[#434655]">
                  Please enter your details to access your portal.
                  <br />
                  <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg mt-1.5 inline-block border border-blue-100 font-semibold space-x-1">
                    <span>Patient: <strong>sarah@mediconnect.com</strong></span>
                    <span className="text-slate-300">•</span>
                    <span>Staff: <strong>staff@mediconnect.com</strong></span>
                    <span className="text-slate-300">•</span>
                    <span>Pass: <strong>password</strong></span>
                  </span>
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-5">
                <div className="space-y-1.5 text-left">
                  <label className="text-sm font-medium text-[#121c2a]" htmlFor="login-username">
                    Email or Phone Number
                  </label>
                  <div className="flex items-center border border-[#c3c6d7] rounded-xl bg-[#f8f9ff] px-4 py-3 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition-all">
                    <Mail className="w-5 h-5 text-[#737686] mr-3" />
                    <input
                      className="bg-transparent border-none outline-none w-full text-sm p-0 placeholder:text-[#c3c6d7] text-[#121c2a] focus:ring-0"
                      id="login-username"
                      type="text"
                      placeholder="e.g. name@hospital.com"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-[#121c2a]" htmlFor="login-password">
                      Password
                    </label>
                    <a className="text-[#2563eb] text-xs font-semibold hover:underline" href="#">
                      Forgot Password?
                    </a>
                  </div>
                  <div className="flex items-center border border-[#c3c6d7] rounded-xl bg-[#f8f9ff] px-4 py-3 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition-all">
                    <Lock className="w-5 h-5 text-[#737686] mr-3" />
                    <input
                      className="bg-transparent border-none outline-none w-full text-sm p-0 placeholder:text-[#c3c6d7] text-[#121c2a] focus:ring-0"
                      id="login-password"
                      type={showLoginPass ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPass(!showLoginPass)}
                      className="text-[#737686] hover:text-[#121c2a] transition-colors ml-2"
                      id="toggle-login-pass"
                    >
                      {showLoginPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#2563eb] text-white py-3.5 rounded-xl font-bold hover:bg-[#004ac6] transition-all shadow-md active:scale-[0.99] mt-6"
                  id="submit-login"
                >
                  Sign In to Portal
                </button>
              </form>
            </div>
          ) : (
            /* Register Form */
            <div className="animate-in fade-in duration-300">
              <div className="mb-6 text-left">
                <h2 className="text-2xl font-bold text-[#121c2a] mb-2 font-display-lg font-headline-md">Join MediConnect</h2>
                <p className="text-sm text-[#434655]">Start your journey with secure health management.</p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                {/* Role Switch */}
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-semibold text-[#121c2a] uppercase tracking-wide">
                    I am a...
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="cursor-pointer">
                      <input
                        type="radio"
                        name="auth-role"
                        className="peer hidden"
                        checked={role === 'patient'}
                        onChange={() => setRole('patient')}
                      />
                      <div className="border border-[#c3c6d7] text-center py-2.5 rounded-xl peer-checked:bg-[#2563eb]/10 peer-checked:border-[#2563eb] peer-checked:text-[#2563eb] hover:bg-[#f8f9ff] transition-all">
                        <span className="text-xs font-bold">Patient</span>
                      </div>
                    </label>

                    <label className="cursor-pointer">
                      <input
                        type="radio"
                        name="auth-role"
                        className="peer hidden"
                        checked={role === 'clinic'}
                        onChange={() => setRole('clinic')}
                      />
                      <div className="border border-[#c3c6d7] text-center py-2.5 rounded-xl peer-checked:bg-[#2563eb]/10 peer-checked:border-[#2563eb] peer-checked:text-[#2563eb] hover:bg-[#f8f9ff] transition-all">
                        <span className="text-xs font-bold">Clinic</span>
                      </div>
                    </label>

                    <label className="cursor-pointer">
                      <input
                        type="radio"
                        name="auth-role"
                        className="peer hidden"
                        checked={role === 'hospital'}
                        onChange={() => setRole('hospital')}
                      />
                      <div className="border border-[#c3c6d7] text-center py-2.5 rounded-xl peer-checked:bg-[#2563eb]/10 peer-checked:border-[#2563eb] peer-checked:text-[#2563eb] hover:bg-[#f8f9ff] transition-all">
                        <span className="text-xs font-bold">Hospital</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Name */}
                <div className="space-y-1.5 text-left">
                  <label className="text-sm font-medium text-[#121c2a]" htmlFor="reg-name">
                    Full Name
                  </label>
                  <div className="flex items-center border border-[#c3c6d7] rounded-xl bg-[#f8f9ff] px-4 py-2.5 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition-all">
                    <UserIcon className="w-5 h-5 text-[#737686] mr-3" />
                    <input
                      className="bg-transparent border-none outline-none w-full text-sm p-0 placeholder:text-[#c3c6d7] text-[#121c2a] focus:ring-0"
                      id="reg-name"
                      type="text"
                      placeholder="John Doe"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                    />
                  </div>
                </div>

                {/* Email / Phone side by side */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-left">
                    <label className="text-sm font-medium text-[#121c2a]" htmlFor="reg-phone">
                      Phone Number
                    </label>
                    <div className="flex items-center border border-[#c3c6d7] rounded-xl bg-[#f8f9ff] px-3 py-2.5 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition-all">
                      <Phone className="w-4 h-4 text-[#737686] mr-2" />
                      <input
                        className="bg-transparent border-none outline-none w-full text-xs sm:text-sm p-0 placeholder:text-[#c3c6d7] text-[#121c2a] focus:ring-0"
                        id="reg-phone"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-sm font-medium text-[#121c2a]" htmlFor="reg-email">
                      Email
                    </label>
                    <div className="flex items-center border border-[#c3c6d7] rounded-xl bg-[#f8f9ff] px-3 py-2.5 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition-all">
                      <Mail className="w-4 h-4 text-[#737686] mr-2" />
                      <input
                        className="bg-transparent border-none outline-none w-full text-xs sm:text-sm p-0 placeholder:text-[#c3c6d7] text-[#121c2a] focus:ring-0"
                        id="reg-email"
                        type="email"
                        placeholder="name@email.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Password / Confirm password stack */}
                <div className="space-y-1.5 text-left">
                  <label className="text-sm font-medium text-[#121c2a]" htmlFor="reg-pass">
                    Password
                  </label>
                  <div className="flex items-center border border-[#c3c6d7] rounded-xl bg-[#f8f9ff] px-4 py-2.5 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition-all">
                    <Lock className="w-5 h-5 text-[#737686] mr-3" />
                    <input
                      className="bg-transparent border-none outline-none w-full text-sm p-0 placeholder:text-[#c3c6d7] text-[#121c2a] focus:ring-0"
                      id="reg-pass"
                      type={showRegPass ? 'text' : 'password'}
                      placeholder="Create safe password"
                      value={regPass}
                      onChange={(e) => setRegPass(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPass(!showRegPass)}
                      className="text-[#737686] hover:text-[#121c2a] ml-2"
                      id="toggle-reg-pass"
                    >
                      {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-sm font-medium text-[#121c2a]" htmlFor="reg-confirm">
                    Confirm Password
                  </label>
                  <div className="flex items-center border border-[#c3c6d7] rounded-xl bg-[#f8f9ff] px-4 py-2.5 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition-all">
                    <Lock className="w-5 h-5 text-[#737686] mr-3" />
                    <input
                      className="bg-transparent border-none outline-none w-full text-sm p-0 placeholder:text-[#c3c6d7] text-[#121c2a] focus:ring-0"
                      id="reg-confirm"
                      type={showRegPass ? 'text' : 'password'}
                      placeholder="Repeat your password"
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#2563eb] text-white py-3 rounded-xl font-bold hover:bg-[#004ac6] transition-all shadow-md active:scale-[0.99] mt-4"
                  id="submit-register"
                >
                  Create My Account
                </button>
              </form>
            </div>
          )}

          {/* Secure details badging */}
          <div className="mt-8 pt-6 border-t border-[#c3c6d7]/30 flex items-center justify-center gap-6 opacity-75">
            <div className="flex items-center gap-1.5 text-xs text-[#434655] font-medium">
              <ShieldCheck className="w-4.5 h-4.5 text-[#006c49]" />
              Secure & Encrypted
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#434655] font-medium">
              <CheckCircle className="w-4.5 h-4.5 text-[#006c49]" />
              HIPAA Compliant
            </div>
          </div>
        </div>

        {/* Supporting disclosures footer */}
        <div className="absolute bottom-6 text-center space-y-3 w-full px-6 pointer-events-auto">
          <p className="text-xs text-[#434655]">
            By continuing, you agree to MediConnect’s{' '}
            <a className="text-[#2563eb] hover:underline" href="#">Terms of Service</a> and{' '}
            <a className="text-[#2563eb] hover:underline" href="#">Privacy Policy</a>.
          </p>
          <div className="flex justify-center gap-3 text-xs text-[#434655]">
            <a className="hover:text-[#2563eb] transition-colors" href="#">Need Help?</a>
            <span>•</span>
            <a className="hover:text-[#2563eb] transition-colors" href="#">Contact Support</a>
          </div>
        </div>
      </main>
    </div>
  );
}
