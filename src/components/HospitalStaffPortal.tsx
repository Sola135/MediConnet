import { useState, useEffect, useMemo } from 'react';
import { 
  Building2, Users, Calendar, ClipboardList, Activity, Star, 
  MessageSquare, BarChart3, Settings, LogOut, ChevronLeft, ChevronRight, 
  Menu, Bell, Search, Compass, RefreshCw, Sparkles, ShieldAlert, BadgeInfo 
} from 'lucide-react';
import { User, Appointment, Referral, Doctor, Department, HospitalSchedule, SmsLog, HospitalPatient } from '../types';

// Importing Subviews
import HospitalDashboardView from './HospitalDashboardView';
import HospitalAppointmentsView from './HospitalAppointmentsView';
import HospitalPatientsView from './HospitalPatientsView';
import HospitalReferralsView from './HospitalReferralsView';
import HospitalDoctorsView from './HospitalDoctorsView';
import HospitalDepartmentsView from './HospitalDepartmentsView';
import HospitalSchedulesView from './HospitalSchedulesView';
import HospitalSmsNotificationsView from './HospitalSmsView';
import HospitalReportsView from './HospitalReportsView';
import HospitalSettingsView from './HospitalSettingsView';

import { 
  initialDepartments, initialDoctors, initialPatients, 
  initialReferrals, initialAppointments, initialSchedules, 
  initialSmsLogs, initialNotificationFeed 
} from './hospitalData';

interface HospitalStaffPortalProps {
  user: User;
  onLogout: () => void;
}

export default function HospitalStaffPortal({ user, onLogout }: HospitalStaffPortalProps) {
  // Sidebar Toggles
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  // Tab states
  const [activeTab, setActiveTab] = useState<string>('Dashboard');

  // Load state from local storage or defaults
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('mediconnect_hospital_appointments');
    return saved ? JSON.parse(saved) : initialAppointments;
  });

  const [referrals, setReferrals] = useState<Referral[]>(() => {
    const saved = localStorage.getItem('mediconnect_hospital_referrals');
    return saved ? JSON.parse(saved) : initialReferrals;
  });

  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    const saved = localStorage.getItem('mediconnect_hospital_doctors');
    return saved ? JSON.parse(saved) : initialDoctors;
  });

  const [departments, setDepartments] = useState<Department[]>(() => {
    const saved = localStorage.getItem('mediconnect_hospital_departments');
    return saved ? JSON.parse(saved) : initialDepartments;
  });

  const [schedules, setSchedules] = useState<HospitalSchedule[]>(() => {
    const saved = localStorage.getItem('mediconnect_hospital_schedules');
    return saved ? JSON.parse(saved) : initialSchedules;
  });

  const [patients, setPatients] = useState<HospitalPatient[]>(() => {
    const saved = localStorage.getItem('mediconnect_hospital_patients');
    return saved ? JSON.parse(saved) : initialPatients;
  });

  const [smsLogs, setSmsLogs] = useState<SmsLog[]>(() => {
    const saved = localStorage.getItem('mediconnect_hospital_sms');
    return saved ? JSON.parse(saved) : initialSmsLogs;
  });

  const [notificationFeed, setNotificationFeed] = useState(() => {
    const saved = localStorage.getItem('mediconnect_hospital_notifications');
    return saved ? JSON.parse(saved) : initialNotificationFeed;
  });

  // Global search bar text
  const [globalQuery, setGlobalQuery] = useState('');
  const [isGlobalMatchesDropdown, setIsGlobalMatchesDropdown] = useState(false);

  // Sync state with localstorage on change
  useEffect(() => {
    localStorage.setItem('mediconnect_hospital_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('mediconnect_hospital_referrals', JSON.stringify(referrals));
  }, [referrals]);

  useEffect(() => {
    localStorage.setItem('mediconnect_hospital_doctors', JSON.stringify(doctors));
  }, [doctors]);

  useEffect(() => {
    localStorage.setItem('mediconnect_hospital_departments', JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem('mediconnect_hospital_schedules', JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem('mediconnect_hospital_patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('mediconnect_hospital_sms', JSON.stringify(smsLogs));
  }, [smsLogs]);

  useEffect(() => {
    localStorage.setItem('mediconnect_hospital_notifications', JSON.stringify(notificationFeed));
  }, [notificationFeed]);

  // Handler to log real-time notification activities
  const handleAddNotification = (text: string, type: 'appointment' | 'referral' | 'doctor' | 'system') => {
    const newFeedItem = {
      id: `feed_${Date.now()}`,
      text,
      time: 'Just now',
      type
    };
    setNotificationFeed((prev: any) => [newFeedItem, ...prev]);
  };

  /**
   * Action trigger: Automatically pre-fills details to create/book an appointment from an accepted referral!
   */
  const handleTriggerConvertBooking = (referral: Referral) => {
    // Generate new appointment from accepted referral
    const matchedDoc = doctors.find(d => d.name === referral.assignedDoctorId) || doctors[0];
    const newApt: Appointment = {
      id: `APT-${Date.now().toString().slice(-4)}`,
      specialty: departments.find(d => d.id === referral.assignedDeptId)?.name || matchedDoc.specialization,
      doctor: referral.assignedDoctorId || matchedDoc.name,
      date: '2026-06-19', // Today
      time: '04:30 PM — 05:00 PM',
      location: 'Building A, Clinic Room B',
      status: 'pending' as const,
      patientId: `pat_${referral.phone.slice(-4)}`,
      patientName: referral.patientName,
      symptoms: referral.symptoms,
      urgency: referral.urgency,
      referralSource: referral.clinicName,
      notes: referral.reason
    };

    setAppointments([newApt, ...appointments]);
    handleAddNotification(`Booked consultation request from Referral ${referral.id} admission.`, 'appointment');
    
    // Automatically focus on Appointments section
    setActiveTab('Appointments');
    alert(`Accepted referral was converted! Appointment slot [${newApt.id}] was logged under pending confirmation.`);
  };

  // Sidebar Menu choices list
  const SIDEBAR_ITEMS = [
    { name: 'Dashboard', icon: Compass },
    { name: 'Appointments', icon: Calendar, badge: appointments.filter(a => a.status === 'pending').length },
    { name: 'Patients', icon: Users },
    { name: 'Referrals', icon: ClipboardList, badge: referrals.filter(r => r.status === 'pending').length },
    { name: 'Doctors', icon: Activity },
    { name: 'Departments', icon: Building2 },
    { name: 'Schedules', icon: RefreshCw },
    { name: 'SMS Notifications', icon: MessageSquare },
    { name: 'Reports', icon: BarChart3 },
    { name: 'Settings', icon: Settings }
  ];

  // Global Search mapping over Patients, Doctors, Appointments, Departments, Referrals
  const globalMatches = useMemo(() => {
    if (!globalQuery.trim()) return [];

    let results: Array<{ id: string; title: string; category: string; tabTarget: string }> = [];

    // Patients lookup
    patients.forEach(p => {
      if (p.fullName.toLowerCase().includes(globalQuery.toLowerCase())) {
        results.push({ id: p.id, title: p.fullName, category: 'Patient', tabTarget: 'Patients' });
      }
    });

    // Doctors lookup
    doctors.forEach(d => {
      if (d.name.toLowerCase().includes(globalQuery.toLowerCase()) || d.specialization.toLowerCase().includes(globalQuery.toLowerCase())) {
        results.push({ id: d.id, title: `${d.name} (${d.specialization})`, category: 'Specialist', tabTarget: 'Doctors' });
      }
    });

    // Departments lookup
    departments.forEach(d => {
      if (d.name.toLowerCase().includes(globalQuery.toLowerCase())) {
        results.push({ id: d.id, title: d.name, category: 'Care Wing', tabTarget: 'Departments' });
      }
    });

    // Appointments lookup
    appointments.forEach(a => {
      if ((a.patientName || '').toLowerCase().includes(globalQuery.toLowerCase()) || a.id.toLowerCase().includes(globalQuery.toLowerCase())) {
        results.push({ id: a.id, title: `Apt with ${a.patientName || 'Anonymous'}`, category: 'Appointment', tabTarget: 'Appointments' });
      }
    });

    // Referrals lookup
    referrals.forEach(r => {
      if (r.patientName.toLowerCase().includes(globalQuery.toLowerCase()) || r.id.toLowerCase().includes(globalQuery.toLowerCase())) {
        results.push({ id: r.id, title: `Ref for ${r.patientName}`, category: 'Referral Pipeline', tabTarget: 'Referrals' });
      }
    });

    return results.slice(0, 10); // cap to 10
  }, [globalQuery, patients, doctors, departments, appointments, referrals]);

  return (
    <div className="min-h-screen bg-[#f8fbfe] text-slate-700 font-sans flex flex-col md:flex-row relative">
      
      {/* Dynamic Desktop/Sidebar frame */}
      <aside className={`bg-slate-900 text-white flex-shrink-0 transition-all duration-300 flex flex-col justify-between select-none z-40 ${
        isSidebarCollapsed ? 'md:w-20' : 'md:w-64'
      } hidden md:flex`}>
        
        <div>
          {/* logo / brand bar */}
          <div className="h-16 border-b border-slate-800/80 px-4 flex items-center justify-between">
            <div className={`flex items-center space-x-2.5 truncate transition-all duration-300 ${isSidebarCollapsed ? 'opacity-0 scale-50' : 'opacity-100'}`}>
              <div className="p-1.5 bg-blue-600 rounded-lg">
                <Activity className="h-5 w-5 text-white animate-pulse" />
              </div>
              <span className="font-bold tracking-tight text-white text-base">MC Staff Panel</span>
            </div>
            
            {/* Collapse toggle */}
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              {isSidebarCollapsed ? <ChevronRight className="h-4.5 w-4.5" /> : <ChevronLeft className="h-4.5 w-4.5" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActiveTab(item.name);
                    setGlobalQuery('');
                    setIsGlobalMatchesDropdown(false);
                  }}
                  className={`w-full flex items-center p-2.5 rounded-xl text-xs font-semibold select-none group transition-all relative ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-sm font-bold' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <IconComp className={`h-4.5 w-4.5 flex-shrink-0 mr-3 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'}`} />
                  <span className={`transition-opacity duration-300 ${isSidebarCollapsed ? 'md:opacity-0 md:w-0' : 'opacity-100'}`}>
                    {item.name}
                  </span>
                  
                  {/* Badge alerts overlay */}
                  {item.badge && item.badge > 0 && (
                    <span className={`absolute right-3 px-1.5 py-0.2 rounded-md font-bold text-[9px] ${
                      isActive ? 'bg-white text-blue-600' : 'bg-red-500 text-white animate-pulse'
                    } ${isSidebarCollapsed ? 'top-1 right-1' : ''}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Profile & Logout bottom footer */}
        <div className="p-3 border-t border-slate-800/80">
          <div className={`p-2.5 flex items-center space-x-3.5 bg-slate-800/40 rounded-xl mb-2 overflow-hidden truncate transition-opacity duration-300 ${
            isSidebarCollapsed ? 'justify-center p-1.5' : ''
          }`}>
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black flex items-center justify-center flex-shrink-0 text-sm">
              S
            </div>
            {!isSidebarCollapsed && (
              <div className="min-w-0">
                <p className="font-bold text-xs truncate text-white">{user.fullName}</p>
                <span className="text-[10px] text-slate-450 block truncate">Admissions Registrar</span>
              </div>
            )}
          </div>

          <button 
            onClick={onLogout}
            className={`w-full flex items-center justify-center p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-all font-semibold text-xs whitespace-nowrap space-x-2`}
          >
            <LogOut className="h-4.5 w-4.5" />
            {!isSidebarCollapsed && <span>De-authenticate</span>}
          </button>
        </div>

      </aside>

      {/* Mobile Drawer Navigation (visible on triggers only) */}
      <div className="md:hidden block bg-slate-900 border-b border-slate-800 text-white px-4 py-3.5 flex items-center justify-between z-50 sticky top-0 no-print">
        <div className="flex items-center space-x-2">
          <div className="p-1 bg-blue-600 rounded-lg">
            <Activity className="h-4 w-4" />
          </div>
          <span className="font-bold text-xs tracking-tight">MediConnect Staff</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            className="p-1 hover:bg-slate-800 rounded-lg"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {isMobileSidebarOpen && (
          <div className="fixed inset-0 top-[49px] bg-slate-900/98 z-50 flex flex-col p-4 animate-in fade-in slide-in-from-top-4">
            <div className="space-y-1 flex-1 overflow-y-auto">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActiveTab(item.name);
                      setIsMobileSidebarOpen(false);
                      setGlobalQuery('');
                    }}
                    className={`w-full flex items-center p-3 rounded-xl text-xs font-bold ${
                      isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 mr-3" />
                    <span>{item.name}</span>
                    {item.badge && item.badge > 0 && (
                      <span className="ml-auto bg-red-500 text-white px-1.5 py-0.2 rounded-md text-[9px] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-slate-800 pt-4 mt-4 text-xs">
              <button 
                onClick={onLogout}
                className="w-full py-3 bg-rose-500/10 text-rose-455 font-bold rounded-xl flex items-center justify-center space-x-1.5"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Log out / Deactivate</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content frame with breadcrumbs and active subview */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Sticky Header containing Global Search, Breadcrumbs, Profile */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 sticky top-0 z-30 no-print">
          
          {/* Left: active Breadcrumb indicators */}
          <div className="flex items-center space-x-1 text-xs font-semibold text-slate-400">
            <Compass className="h-4 w-4 text-slate-407" />
            <span>MediConnect</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-705 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 font-bold">{activeTab}</span>
          </div>

          {/* Right/Center: Interoperable search, notices alert */}
          <div className="flex items-center space-x-3.5">
            {/* Global search */}
            <div className="relative hidden sm:block">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-402">
                <Search className="h-4 w-4" />
              </span>
              <input 
                type="text" 
                placeholder="Global clinic lookup Patients/Doctors/Apts..."
                value={globalQuery}
                onFocus={() => setIsGlobalMatchesDropdown(true)}
                onChange={(e) => setGlobalQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 border border-slate-200 bg-[#f8fbfe] focus:bg-white rounded-xl text-xs placeholder:text-slate-400 placeholder:font-medium focus:outline-hidden focus:border-blue-500 transition-all w-60 lg:w-72"
              />

              {/* results dropdown matches */}
              {isGlobalMatchesDropdown && globalQuery && (
                <div className="absolute top-11 right-0 w-80 bg-white border border-slate-100 rounded-xl shadow-xl max-h-72 overflow-y-auto p-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-1.5">
                  <div className="p-2 border-b border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Pipeline search outcomes ({globalMatches.length})
                  </div>
                  {globalMatches.length === 0 ? (
                    <div className="p-4 text-center text-slate-400">No matching indexes found.</div>
                  ) : (
                    globalMatches.map((res) => (
                      <div 
                        key={res.id}
                        onClick={() => {
                          setActiveTab(res.tabTarget);
                          setIsGlobalMatchesDropdown(false);
                          setGlobalQuery('');
                        }}
                        className="p-2 hover:bg-slate-50 cursor-pointer rounded-lg flex items-center justify-between"
                      >
                        <div>
                          <p className="font-bold text-slate-800">{res.title}</p>
                          <span className="text-[10px] text-slate-400 block font-mono">{res.id}</span>
                        </div>
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 border border-blue-100 flex-shrink-0">
                          {res.category}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Quick action: triggers notification box in dashboard */}
            <button 
              onClick={() => setActiveTab('SMS Notifications')}
              className="p-2 border border-slate-100 rounded-xl hover:bg-slate-50 relative"
              title="Pipeline Alert center notifications"
            >
              <Bell className="h-4.5 w-4.5 text-slate-500 animate-pulse" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500"></span>
            </button>
          </div>

        </header>

        {/* Main interactive sub-view loader with visual backdrop padding */}
        <section className="p-6 flex-1 overflow-y-auto max-w-7xl mx-auto w-full">
          
          {/* Subview router mappings */}
          {activeTab === 'Dashboard' && (
            <HospitalDashboardView 
              appointments={appointments}
              referrals={referrals}
              doctors={doctors}
              departments={departments}
              onNavigateTab={(tab) => {
                const target = SIDEBAR_ITEMS.find(item => item.name.toLowerCase() === tab.toLowerCase());
                if (target) {
                  setActiveTab(target.name);
                } else if (tab === 'Dashboard' || tab === 'Appointments' || tab === 'Referrals' || tab === 'Doctors' || tab === 'Departments' || tab === 'Schedules' || tab === 'SMS Notifications' || tab === 'Reports' || tab === 'Settings') {
                  setActiveTab(tab);
                }
              }}
              recentActivities={notificationFeed}
            />
          )}

          {activeTab === 'Appointments' && (
            <HospitalAppointmentsView 
              appointments={appointments}
              doctors={doctors}
              departments={departments}
              patients={patients}
              onUpdateAppointments={setAppointments}
              onAddActivity={handleAddNotification}
            />
          )}

          {activeTab === 'Patients' && (
            <HospitalPatientsView 
              patients={patients}
              appointments={appointments}
              referrals={referrals}
              onUpdatePatients={setPatients}
              onAddActivity={handleAddNotification}
            />
          )}

          {activeTab === 'Referrals' && (
            <HospitalReferralsView 
              referrals={referrals}
              doctors={doctors}
              departments={departments}
              onUpdateReferrals={setReferrals}
              onAddActivity={handleAddNotification}
              onTriggerBookAppointment={handleTriggerConvertBooking}
            />
          )}

          {activeTab === 'Doctors' && (
            <HospitalDoctorsView 
              doctors={doctors}
              departments={departments}
              onUpdateDoctors={setDoctors}
              onAddActivity={handleAddNotification}
            />
          )}

          {activeTab === 'Departments' && (
            <HospitalDepartmentsView 
              departments={departments}
              doctors={doctors}
              onUpdateDepartments={setDepartments}
              onAddActivity={handleAddNotification}
            />
          )}

          {activeTab === 'Schedules' && (
            <HospitalSchedulesView 
              schedules={schedules}
              doctors={doctors}
              departments={departments}
              onUpdateSchedules={setSchedules}
              onAddActivity={handleAddNotification}
            />
          )}

          {activeTab === 'SMS Notifications' && (
            <HospitalSmsNotificationsView 
              smsLogs={smsLogs}
              patients={patients}
              appointments={appointments}
              notificationFeed={notificationFeed}
              onUpdateSmsLogs={setSmsLogs}
              onAddActivity={handleAddNotification}
            />
          )}

          {activeTab === 'Reports' && (
            <HospitalReportsView 
              appointments={appointments}
              referrals={referrals}
              doctors={doctors}
              departments={departments}
            />
          )}

          {activeTab === 'Settings' && (
            <HospitalSettingsView />
          )}

        </section>

      </main>

    </div>
  );
}
