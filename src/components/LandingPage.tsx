import { Activity, Shield, Calendar, ArrowRight, BookOpen, MessageSquare, ClipboardCheck, ArrowUpRight, Star, HeartHandshake } from 'lucide-react';

interface LandingPageProps {
  onNavigate: (view: 'landing' | 'auth' | 'dashboard' | 'triage', authMode?: 'login' | 'register') => void;
  isLoggedIn: boolean;
}

export default function LandingPage({ onNavigate, isLoggedIn }: LandingPageProps) {
  return (
    <div className="bg-[#f8f9ff] text-[#121c2a] min-h-screen">
      {/* TopNavBar */}
      <header className="fixed top-0 w-full z-50 bg-[#f8f9ff]/90 backdrop-blur-md border-b border-[#c3c6d7]/30">
        <div className="max-w-7xl mx-auto h-16 px-6 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('landing')}>
            <div className="flex items-center justify-center w-9 h-9 bg-[#2563eb] text-white rounded-lg">
              <Activity className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-[#004ac6] tracking-tight">MediConnect</span>
          </div>
          
          <nav className="hidden md:flex gap-8 items-center">
            <a className="text-[#434655] font-medium hover:text-[#2563eb] transition-colors text-sm" href="#features">Features</a>
            <a className="text-[#434655] font-medium hover:text-[#2563eb] transition-colors text-sm" href="#how-it-works">How It Works</a>
            <a className="text-[#434655] font-medium hover:text-[#2563eb] transition-colors text-sm" href="#testimonials">Testimonials</a>
          </nav>

          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <button 
                onClick={() => onNavigate('dashboard')}
                className="bg-[#2563eb] text-white px-5 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-[#004ac6] transition-colors flex items-center gap-1.5"
                id="header-dashboard-btn"
              >
                Go to Portal
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button 
                  onClick={() => onNavigate('auth', 'login')}
                  className="text-[#2563eb] hover:text-[#004ac6] font-semibold transition-colors text-xs sm:text-sm"
                  id="header-login-btn"
                >
                  Login
                </button>
                <button 
                  onClick={() => onNavigate('auth', 'register')}
                  className="bg-[#2563eb] text-white px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-bold shadow-sm hover:bg-[#004ac6] transition-colors"
                  id="header-get-started-btn"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 md:py-24 px-6 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 space-y-8 z-10 text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#6cf8bb]/25 text-[#005236] text-[12px] font-semibold border border-[#6cf8bb]/40">
              <Shield className="w-3.5 h-3.5 text-[#006c49]" />
              Trusted by 50+ Regional Hospitals
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight text-[#121c2a]">
              Connecting Rural Patients to <span className="text-[#2563eb]">Better Healthcare</span>
            </h1>
            
            <p className="text-base sm:text-lg text-[#434655] max-w-xl leading-relaxed">
              Bridging the gap between remote communities and specialist medical care through seamless digital triage, SMS reminders, and integrated hospital management.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => isLoggedIn ? onNavigate('dashboard') : onNavigate('auth', 'register')}
                className="bg-[#2563eb] hover:bg-[#004ac6] text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-transform hover:-translate-y-0.5"
                id="hero-book-btn"
              >
                Book Appointment
                <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => onNavigate('auth', 'register')}
                className="bg-white border border-[#c3c6d7] text-[#121c2a] px-8 py-4 rounded-xl font-bold hover:bg-[#eff4ff] transition-colors shadow-sm"
                id="hero-get-started-btn"
              >
                Get Started
              </button>
            </div>
          </div>

          <div className="flex-1 relative w-full max-w-lg lg:max-w-none">
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#6cf8bb]/15 rounded-full blur-3xl -z-10"></div>
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white transition-all duration-500 hover:rotate-0 rotate-1 md:rotate-2">
              <img 
                className="w-full h-[400px] sm:h-[480px] object-cover" 
                alt="A group of diverse and professional healthcare providers" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBQtVHpKJJ0ghk8pZr6o7rNV70dqoEg6dc7XOoLRkJzE8sl675neRUD4GGtnqkHprB6UTEYM8jz0V1tc2KDHRD2dZdDb8tEq_eS9GzGk11exUSv0Hjo9FgKBvR1P_NDe_hnPk9OEN9TwxjI8oqkyICHLMJuvQj3qWcwE_IAI--VvyMoWwurhCdz4DzD1xZGaCrTYsa3nkT_zaIMVOB1N4vmjYm_yZsUq99TvEo1m0UKXNs7da1haQx7hXSYwkR3YJFPR1GLgAs2W0Qx"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-white/40 flex items-center gap-4 shadow-lg">
                <div className="bg-[#6cf8bb]/30 p-3 rounded-full text-[#006c49]">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#121c2a]">Doctor-verified referrals</p>
                  <p className="text-xs text-[#434655]">Access specialist care in minutes</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-[#eff4ff] py-20 md:py-24" id="features">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
              <h2 className="text-3xl font-bold tracking-tight text-[#121c2a] sm:text-4xl">
                Designed for Seamless Care
              </h2>
              <p className="text-base text-[#434655]">
                Our platform integrates directly with healthcare workflows to eliminate administrative barriers and focus on what matters most: patient health.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Feature 1 */}
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#c3c6d7]/20 hover:shadow-md transition-shadow group">
                <div className="w-12 h-12 bg-[#2563eb]/10 text-[#2563eb] rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#2563eb] group-hover:text-white transition-all">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#121c2a] mb-2">Online Booking</h3>
                <p className="text-sm text-[#434655] leading-relaxed">
                  Simple, responsive interface for scheduling appointments with local practitioners or specialists.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#c3c6d7]/20 hover:shadow-md transition-shadow group">
                <div className="w-12 h-12 bg-[#2563eb]/10 text-[#2563eb] rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#2563eb] group-hover:text-white transition-all">
                  <ClipboardCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#121c2a] mb-2">Symptom Triage</h3>
                <p className="text-sm text-[#434655] leading-relaxed">
                  Guided digital assessment to prioritize urgent cases and direct patients to the right level of care.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#c3c6d7]/20 hover:shadow-md transition-shadow group">
                <div className="w-12 h-12 bg-[#2563eb]/10 text-[#2563eb] rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#2563eb] group-hover:text-white transition-all">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#121c2a] mb-2">SMS Reminders</h3>
                <p className="text-sm text-[#434655] leading-relaxed">
                  Reduce no-shows with automated text alerts, critical for patients in areas with limited internet access.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#c3c6d7]/20 hover:shadow-md transition-shadow group">
                <div className="w-12 h-12 bg-[#2563eb]/10 text-[#2563eb] rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#2563eb] group-hover:text-white transition-all">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#121c2a] mb-2">Referral Management</h3>
                <p className="text-sm text-[#434655] leading-relaxed">
                  Digital tracking of referrals to larger hospitals, ensuring no patient gets lost in the transition.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 md:py-24 max-w-7xl mx-auto px-6 overflow-hidden" id="how-it-works">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 space-y-6 text-left">
              <h2 className="text-3xl font-bold tracking-tight text-[#121c2a] sm:text-4xl">
                Simple Care in 3 Steps
              </h2>
              <p className="text-base text-[#434655] max-w-xl">
                We've streamlined the journey from registration to recovery, making professional healthcare accessible to everyone, everywhere.
              </p>
              
              <div className="space-y-10 mt-12">
                <div className="flex gap-6 items-start">
                  <div className="flex-shrink-0 w-12 h-12 bg-[#2563eb] text-white rounded-full flex items-center justify-center font-bold text-lg shadow-sm">
                    1
                  </div>
                  <div className="space-y-1 text-left">
                    <h4 className="text-lg font-bold text-[#121c2a]">Register</h4>
                    <p className="text-sm text-[#434655] max-w-md">
                      Create your health profile securely. It only takes 2 minutes and helps us provide personalized care tracking.
                    </p>
                  </div>
                </div>

                <div className="flex gap-6 items-start">
                  <div className="flex-shrink-0 w-12 h-12 bg-[#2563eb] text-white rounded-full flex items-center justify-center font-bold text-lg shadow-sm">
                    2
                  </div>
                  <div className="space-y-1 text-left">
                    <h4 className="text-lg font-bold text-[#121c2a]">Consult / Triage</h4>
                    <p className="text-sm text-[#434655] max-w-md">
                      Answer simple, diagnostic questions to determine the best path forward for your symptoms based on urgency.
                    </p>
                  </div>
                </div>

                <div className="flex gap-6 items-start">
                  <div className="flex-shrink-0 w-12 h-12 bg-[#2563eb] text-white rounded-full flex items-center justify-center font-bold text-lg shadow-sm">
                    3
                  </div>
                  <div className="space-y-1 text-left">
                    <h4 className="text-lg font-bold text-[#121c2a]">Get Care</h4>
                    <p className="text-sm text-[#434655] max-w-md">
                      Receive your treatment recommendation, schedule an expert consultation, and receive text status updates.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dashboard Mockup Representation */}
            <div className="flex-1 w-full max-w-lg">
              <div className="relative p-6 sm:p-8 bg-[#dee9fc] rounded-3xl border border-[#c3c6d7]/30">
                <div className="bg-white rounded-2xl p-6 shadow-xl border border-[#c3c6d7]/50 text-left">
                  <div className="flex items-center justify-between mb-6">
                    <h5 className="font-bold text-[#2563eb] text-sm tracking-wide uppercase">Appointment Dashboard</h5>
                    <span className="bg-[#6cf8bb]/30 text-[#00714d] px-3 py-1 rounded-full text-[11px] font-bold border border-[#6cf8bb]/50">
                      LIVE
                    </span>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="p-4 bg-[#f8f9ff] rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#2563eb]/10 flex items-center justify-center text-[#2563eb]">
                          <Activity className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#121c2a]">S. Mwangi</p>
                          <p className="text-xs text-[#434655]">Triage Completed</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#006c49]">Awaiting referral</span>
                    </div>

                    <div className="p-4 bg-[#f8f9ff] rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#2563eb]/10 flex items-center justify-center text-[#2563eb]">
                          <Activity className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#121c2a]">J. Doe</p>
                          <p className="text-xs text-[#434655]">Consultation</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#2563eb]">In progress</span>
                    </div>

                    <div className="mt-6 p-4 rounded-xl bg-[#2563eb] text-white text-center">
                      <p className="text-xs font-medium opacity-80 mb-1">Next SMS Reminder</p>
                      <p className="text-lg font-bold">14:00 PM</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="bg-[#d9e3f6]/40 py-20 md:py-24" id="testimonials">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-3xl font-bold tracking-tight text-[#121c2a] text-center mb-16">
              What Our Community Says
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Patient Quote */}
              <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm relative border border-[#c3c6d7]/20 flex flex-col justify-between text-left">
                <span className="text-[#2563eb]/10 absolute top-6 right-8 text-7xl font-serif select-none pointer-events-none">“</span>
                <div className="space-y-6 relative z-10">
                  <p className="text-[17px] italic text-[#121c2a] leading-relaxed">
                    "I used to travel 4 hours just for a check-up. Now I can book my appointments and get triage results from my phone. It has saved me so much time and money."
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-md">
                      <img 
                        className="w-full h-full object-cover" 
                        alt="Sarah M." 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjuP86BYNzIAjytbK5zzyioVUFBZaePh5Rli6MSPuiftf4P7tsWHCuJkB21Lt_IN_qONJkmNIgRE8qiGO9eXNXBm9tgmbMv1TDUAo7YfU2M_RrN4bv-MZ3PmqZCCmpI0Axi3CsvqkP9kYiqOAl_Fp_7WfJCzhbdsbq4cJuvN5IT2tl1_HPTPkZWM_PJTxOtGZMtXSREbphrjMgm_NIUx90lFSQRdRmRYluMYwkyJ7nikjpZLwLWTxplkl8SsYZh8Yx8Pv72QXdKe02"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#121c2a]">Sarah M.</p>
                      <p className="text-xs text-[#434655]">Patient from Nyeri County</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Doctor Quote */}
              <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm relative border border-[#c3c6d7]/20 flex flex-col justify-between text-left">
                <span className="text-[#2563eb]/10 absolute top-6 right-8 text-7xl font-serif select-none pointer-events-none">“</span>
                <div className="space-y-6 relative z-10">
                  <p className="text-[17px] italic text-[#121c2a] leading-relaxed">
                    "MediConnect allows our clinic to focus on the patients who need us most. The hospital referral tracking is a game-changer for regional healthcare coordination."
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-md">
                      <img 
                        className="w-full h-full object-cover" 
                        alt="Dr. James Okoro" 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCGHBaJEa7KkJukq8Aw6Np0c-VGvcaQlZBKG69ZkZOlKUAKLsPupX6-ZIB78dwsnWyX-BD2kgnXvbt2uS042jeZCUh_A_O8cY8Vv6QYl5fabvwuj5krpW61uDclu5uk3vzyS9EF994MB5VlL_QdZAyzjOFvngzJjpBqF1-SAF7gMLw4OBUDVW9fzDrD9KP_JvTIKBqJHyq5lMJeRP628NYM-cCzHu51ZODRtpTynsCqJLhZ1Apf4IjBjmQUAFjqjlkKMhVtEm9e5nZI"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#121c2a]">Dr. James Okoro</p>
                      <p className="text-xs text-[#434655]">Chief Medical Officer</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-6 max-w-7xl mx-auto text-center">
          <div className="bg-[#2563eb] rounded-[2.5rem] p-10 md:p-20 text-white relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
            <div className="relative z-10 space-y-8 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                Ready to experience <br />better healthcare?
              </h2>
              <p className="text-base sm:text-lg text-[#dee9fc] max-w-lg mx-auto">
                Join thousands of patients and providers making healthcare more accessible and efficient every day.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                <button 
                  onClick={() => onNavigate('auth', 'register')}
                  className="bg-white text-[#2563eb] px-8 py-4 rounded-xl font-bold hover:bg-[#f8f9ff] transition-all shadow-md hover:-translate-y-0.5 active:translate-y-0 text-sm"
                  id="cta-register-btn"
                >
                  Register as a Patient
                </button>
                <button 
                  onClick={() => onNavigate('auth', 'register')}
                  className="bg-[#2563eb] text-white border border-white/40 hover:bg-[#004ac6] px-8 py-4 rounded-xl font-bold transition-all text-sm"
                  id="cta-partner-btn"
                >
                  Provider Partnerships
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 px-6 flex flex-col md:flex-row justify-between items-center gap-6 bg-[#d9e3f6] border-t border-[#c3c6d7]/50 mt-12 text-left">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 bg-[#2563eb] text-white rounded-lg">
                <Activity className="w-4 h-4" />
              </div>
              <span className="text-xl font-bold text-[#004ac6] tracking-tight">MediConnect</span>
            </div>
            <p className="text-sm text-[#434655] max-w-xs">
              Revolutionizing rural healthcare through technology, clinical triage, and accessibility.
            </p>
            <p className="text-xs text-[#434655]">
              © 2026 MediConnect Healthcare. All rights reserved.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:justify-items-center">
            <div className="space-y-3">
              <p className="text-sm font-bold text-[#121c2a]">Company</p>
              <ul className="space-y-2 text-xs">
                <li><a className="text-[#434655] hover:underline hover:text-[#2563eb]" href="#">About Us</a></li>
                <li><a className="text-[#434655] hover:underline hover:text-[#2563eb]" href="#">Careers</a></li>
                <li><a className="text-[#434655] hover:underline hover:text-[#2563eb]" href="#">Contact Us</a></li>
              </ul>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-bold text-[#121c2a]">Legal</p>
              <ul className="space-y-2 text-xs">
                <li><a className="text-[#434655] hover:underline hover:text-[#2563eb]" href="#">Privacy Policy</a></li>
                <li><a className="text-[#434655] hover:underline hover:text-[#2563eb]" href="#">Terms of Service</a></li>
                <li><a className="text-[#434655] hover:underline hover:text-[#2563eb]" href="#">Patient Consent</a></li>
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-sm font-bold text-[#121c2a]">Global Access</p>
            <div className="flex gap-3">
              <a className="w-9 h-9 rounded-full border border-[#c3c6d7] flex items-center justify-center hover:bg-[#2563eb] hover:text-white hover:border-transparent transition-all text-[#434655]" href="#">
                <Activity className="w-4 h-4" />
              </a>
              <a className="w-9 h-9 rounded-full border border-[#c3c6d7] flex items-center justify-center hover:bg-[#2563eb] hover:text-white hover:border-transparent transition-all text-[#434655]" href="#">
                <Shield className="w-4 h-4" />
              </a>
              <a className="w-9 h-9 rounded-full border border-[#c3c6d7] flex items-center justify-center hover:bg-[#2563eb] hover:text-white hover:border-transparent transition-all text-[#434655]" href="#">
                <Star className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
