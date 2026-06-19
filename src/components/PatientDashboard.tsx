import { useState, useEffect, FormEvent } from 'react';
import { 
  Activity, Calendar, MessageSquare, BookOpen, Bell, User as UserIcon, Plus, ChevronRight, 
  MapPin, Clock, FileText, CheckCircle, Info, Heart, Database, AlertCircle, Trash2, LineChart, LogOut
} from 'lucide-react';
import { User, Appointment, VitalLog, ActivityLog, TriageSubmission } from '../types';

interface PatientDashboardProps {
  user: User;
  onNavigate: (view: 'landing' | 'auth' | 'dashboard' | 'triage') => void;
  onLogout: () => void;
  onUpdateUser: (updatedUser: User) => void;
}

export default function PatientDashboard({ user, onNavigate, onLogout, onUpdateUser }: PatientDashboardProps) {
  // State for appointments
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  // State for vitals logs
  const [vitals, setVitals] = useState<VitalLog[]>([]);
  // State for activity logs
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  
  // Dashboard view settings
  const [activeSnapshot, setActiveSnapshot] = useState<'weight' | 'bloodPressure' | 'heartRate'>('bloodPressure');

  // Modals visibility toggles
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showLogVitalModal, setShowLogVitalModal] = useState(false);
  const [showProfileCompleteModal, setShowProfileCompleteModal] = useState(false);

  // New Appointment Fields
  const [apptSpecialty, setApptSpecialty] = useState('General Consultation');
  const [apptDoctor, setApptDoctor] = useState('Dr. Helena Silva');
  const [apptDate, setApptDate] = useState('2026-06-25');
  const [apptTime, setApptTime] = useState('10:30 AM — 11:15 AM');
  const [apptLocation, setApptLocation] = useState('City General Hospital, Wing B');

  // New Vital Fields
  const [vitalType, setVitalType] = useState<'weight' | 'bloodPressure' | 'heartRate'>('bloodPressure');
  const [singleValue, setSingleValue] = useState<string>('72');
  const [systolicValue, setSystolicValue] = useState<string>('120');
  const [diastolicValue, setDiastolicValue] = useState<string>('80');

  // New Profile Form Fields
  const [profileGender, setProfileGender] = useState(user.gender || 'Female');
  const [profileDOB, setProfileDOB] = useState(user.dob || '1992-05-14');
  const [profilePhone, setProfilePhone] = useState(user.phoneNumber || '+1 (555) 000-2940');

  // Load initial data or fallback to mockup templates
  useEffect(() => {
    // 1. Appointments
    const savedAppts = localStorage.getItem('mediconnect_appointments');
    if (savedAppts) {
      setAppointments(JSON.parse(savedAppts));
    } else {
      const defaultAppts: Appointment[] = [
        {
          id: 'appt_1',
          specialty: 'General Consultation',
          doctor: 'Dr. Helena Silva',
          date: 'Oct 18',
          time: '10:30 AM — 11:15 AM',
          location: 'City General Hospital, Wing B',
          status: 'upcoming'
        }
      ];
      localStorage.setItem('mediconnect_appointments', JSON.stringify(defaultAppts));
      setAppointments(defaultAppts);
    }

    // 2. Vitals
    const savedVitals = localStorage.getItem('mediconnect_vitals');
    if (savedVitals) {
      setVitals(JSON.parse(savedVitals));
    } else {
      const defaultVitals: VitalLog[] = [
        { id: 'v_1', type: 'bloodPressure', systolicValue: 115, diastolicValue: 75, value: 115, date: 'Sept 14' },
        { id: 'v_2', type: 'bloodPressure', systolicValue: 118, diastolicValue: 76, value: 118, date: 'Sept 19' },
        { id: 'v_3', type: 'bloodPressure', systolicValue: 116, diastolicValue: 74, value: 116, date: 'Sept 24' },
        { id: 'v_4', type: 'bloodPressure', systolicValue: 122, diastolicValue: 80, value: 122, date: 'Sept 28' },
        { id: 'v_5', type: 'bloodPressure', systolicValue: 120, diastolicValue: 78, value: 120, date: 'Oct 02' },
        { id: 'v_6', type: 'bloodPressure', systolicValue: 125, diastolicValue: 82, value: 125, date: 'Oct 06' },
        { id: 'v_7', type: 'bloodPressure', systolicValue: 123, diastolicValue: 81, value: 123, date: 'Oct 10' },
        { id: 'v_8', type: 'bloodPressure', systolicValue: 130, diastolicValue: 85, value: 130, date: 'Oct 14' },
        { id: 'v_9', type: 'weight', value: 71, date: 'Sept 14' },
        { id: 'v_10', type: 'weight', value: 71.5, date: 'Sept 28' },
        { id: 'v_11', type: 'weight', value: 72, date: 'Oct 14' },
        { id: 'v_12', type: 'heartRate', value: 72, date: 'Sept 14' },
        { id: 'v_13', type: 'heartRate', value: 74, date: 'Sept 28' },
        { id: 'v_14', type: 'heartRate', value: 78, date: 'Oct 14' },
      ];
      localStorage.setItem('mediconnect_vitals', JSON.stringify(defaultVitals));
      setVitals(defaultVitals);
    }

    // 3. Activities
    const savedActivities = localStorage.getItem('mediconnect_activities');
    if (savedActivities) {
      setActivities(JSON.parse(savedActivities));
    } else {
      const defaultActivities: ActivityLog[] = [
        {
          id: 'act_1',
          title: 'Lab Results Available',
          description: 'Your blood panel results from Oct 10th are now ready for review.',
          timestamp: '2h ago',
          type: 'appointment'
        },
        {
          id: 'act_2',
          title: 'Prescription Refill Approved',
          description: 'Dr. Helena Silva has approved your refill request for Lisinopril 10mg.',
          timestamp: 'Yesterday',
          type: 'vital'
        },
        {
          id: 'act_3',
          title: 'New Clinic Message',
          description: 'Your nurse, Maria Chen, sent a follow-up regarding your last triage overview.',
          timestamp: 'Oct 12',
          type: 'auth'
        }
      ];
      localStorage.setItem('mediconnect_activities', JSON.stringify(defaultActivities));
      setActivities(defaultActivities);
    }
  }, []);

  // Format date helper for logging vitals
  const getTodayFormatted = () => {
    return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Log new vitals handler
  const handleLogVitals = (e: FormEvent) => {
    e.preventDefault();
    
    let newLog: VitalLog;
    const dateStr = getTodayFormatted();

    if (vitalType === 'bloodPressure') {
      const sys = parseInt(systolicValue) || 120;
      const dia = parseInt(diastolicValue) || 80;
      newLog = {
        id: 'v_' + Date.now(),
        type: 'bloodPressure',
        systolicValue: sys,
        diastolicValue: dia,
        value: sys, // primary is systolic
        date: dateStr
      };
    } else {
      const val = parseFloat(singleValue) || 70;
      newLog = {
        id: 'v_' + Date.now(),
        type: vitalType,
        value: val,
        date: dateStr
      };
    }

    const updatedVitals = [...vitals, newLog];
    localStorage.setItem('mediconnect_vitals', JSON.stringify(updatedVitals));
    setVitals(updatedVitals);

    // Add activity
    const newActivity: ActivityLog = {
      id: 'act_' + Date.now(),
      title: `${vitalType === 'bloodPressure' ? 'Blood Pressure' : vitalType === 'weight' ? 'Weight' : 'Heart Rate'} Logged`,
      description: `New measure: ${vitalType === 'bloodPressure' ? `${systolicValue}/${diastolicValue} mmHg` : `${singleValue} ${vitalType === 'weight' ? 'kg' : 'bpm'}`}.`,
      timestamp: 'Just now',
      type: 'vital'
    };
    const updatedActivities = [newActivity, ...activities];
    localStorage.setItem('mediconnect_activities', JSON.stringify(updatedActivities));
    setActivities(updatedActivities);

    setShowLogVitalModal(false);
    // Reset fields
    setSingleValue('72');
    setSystolicValue('120');
    setDiastolicValue('80');
  };

  // Schedule appointment handler
  const handleCreateAppointment = (e: FormEvent) => {
    e.preventDefault();

    // Map selected doctor to matching location / info
    let wing = 'City General Hospital, Wing B';
    if (apptDoctor.includes('Okoro')) {
      wing = 'St. Mary’s General, Cardiology Dept';
    } else if (apptDoctor.includes('Mwangi')) {
      wing = 'Rural Health Center, Clinic G';
    }

    // Format date nicely (e.g., "Oct 25")
    const dateObj = new Date(apptDate);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedDate = dateObj.getDate() ? `${months[dateObj.getMonth()]} ${dateObj.getDate()}` : apptDate;

    const newAppt: Appointment = {
      id: 'appt_' + Date.now(),
      specialty: apptSpecialty,
      doctor: apptDoctor,
      date: formattedDate,
      time: apptTime,
      location: wing,
      status: 'upcoming'
    };

    const updatedAppts = [...appointments, newAppt];
    localStorage.setItem('mediconnect_appointments', JSON.stringify(updatedAppts));
    setAppointments(updatedAppts);

    // Log Activity
    const newActivity: ActivityLog = {
      id: 'act_' + Date.now(),
      title: 'Appointment Booked',
      description: `Consultation with ${apptDoctor} for ${formattedDate} scheduled successfully.`,
      timestamp: 'Just now',
      type: 'appointment'
    };
    const updatedActivities = [newActivity, ...activities];
    localStorage.setItem('mediconnect_activities', JSON.stringify(updatedActivities));
    setActivities(updatedActivities);

    setShowAppointmentModal(false);
  };

  // Cancel Appointment handler
  const handleCancelAppointment = (id: string, name: string) => {
    if (confirm(`Are you sure you want to cancel your appointment with ${name}?`)) {
      const updatedAppts = appointments.map(appt => 
        appt.id === id ? { ...appt, status: 'cancelled' as const } : appt
      ).filter(appt => appt.status !== 'cancelled'); // remove to make layout clean

      localStorage.setItem('mediconnect_appointments', JSON.stringify(updatedAppts));
      setAppointments(updatedAppts);

      const newActivity: ActivityLog = {
        id: 'act_' + Date.now(),
        title: 'Appointment Cancelled',
        description: `Consultation with ${name} was cancelled.`,
        timestamp: 'Just now',
        type: 'appointment'
      };
      
      const updatedActivities = [newActivity, ...activities];
      localStorage.setItem('mediconnect_activities', JSON.stringify(updatedActivities));
      setActivities(updatedActivities);
    }
  };

  // Save profile information handler
  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();

    const updatedUser: User = {
      ...user,
      gender: profileGender,
      dob: profileDOB,
      phoneNumber: profilePhone,
      profileComplete: 100 // Fully completed!
    };

    onUpdateUser(updatedUser);
    localStorage.setItem('mediconnect_current_user', JSON.stringify(updatedUser));

    // Log Activity
    const newActivity: ActivityLog = {
      id: 'act_' + Date.now(),
      title: 'Profile Updated',
      description: 'Your health records and demographic indicators are updated successfully.',
      timestamp: 'Just now',
      type: 'auth'
    };
    const updatedActivities = [newActivity, ...activities];
    localStorage.setItem('mediconnect_activities', JSON.stringify(updatedActivities));
    setActivities(updatedActivities);

    setShowProfileCompleteModal(false);
  };

  // Filters vitals for current select snapshot
  const filteredVitals = vitals.filter(v => v.type === activeSnapshot);

  // Generates bar heights dynamically based on value
  const getMaxVitalValue = () => {
    if (filteredVitals.length === 0) return 100;
    const values = filteredVitals.map(v => v.systolicValue || v.value);
    return Math.max(...values, 100);
  };

  const maxVal = getMaxVitalValue();

  return (
    <div className="bg-[#f8f9ff] text-[#121c2a] min-h-screen flex flex-col md:flex-row text-left">
      {/* SideNavBar (Left Sidebar consistent structure) */}
      <nav className="w-full md:w-64 bg-[#eff4ff] border-r border-[#c3c6d7]/40 flex flex-col justify-between py-6 px-4 shrink-0 shadow-xs">
        <div className="space-y-8">
          <div className="px-4 text-left">
            <h1 className="text-xl font-bold text-[#004ac6] tracking-tight">MediConnect</h1>
            <p className="text-xs text-[#434655] font-medium mt-1">Patient Portal</p>
          </div>
          
          <div className="space-y-1.5">
            <button 
              onClick={() => onNavigate('dashboard')} 
              className="w-full text-left font-semibold text-sm px-4 py-3 bg-[#2563eb] text-white rounded-xl flex items-center gap-3 shadow-md"
            >
              <Activity className="w-5 h-5" />
              Dashboard
            </button>
            <button 
              onClick={() => setShowAppointmentModal(true)} 
              className="w-full text-left font-semibold text-sm px-4 py-3 text-[#434655] hover:bg-[#dee9fc] hover:text-[#004ac6] rounded-xl transition-all flex items-center gap-3"
            >
              <Calendar className="w-5 h-5" />
              Book Appointment
            </button>
            <button 
              onClick={() => onNavigate('triage')} 
              className="w-full text-left font-semibold text-sm px-4 py-3 text-[#434655] hover:bg-[#dee9fc] hover:text-[#004ac6] rounded-xl transition-all flex items-center gap-3"
            >
              <FileText className="w-5 h-5" />
              Symptom Checker
            </button>
            <button 
              onClick={() => setShowProfileCompleteModal(true)} 
              className="w-full text-left font-semibold text-sm px-4 py-3 text-[#434655] hover:bg-[#dee9fc] hover:text-[#004ac6] rounded-xl transition-all flex items-center gap-3"
            >
              <UserIcon className="w-5 h-5" />
              Profile
            </button>
          </div>
        </div>

        <div className="space-y-4 pt-6">
          <div className="p-4 bg-[#2563eb] text-white rounded-xl text-left shadow-xs">
            <p className="text-xs opacity-75 font-medium uppercase tracking-wide">Help Desk</p>
            <p className="text-sm font-bold mt-0.5">24/7 Support Active</p>
            <p className="text-xs opacity-80 mt-1 font-mono">1-800-MEDI-HELP</p>
          </div>

          <div className="p-3 bg-[#dee9fc] rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-left">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 shrink-0">
                <img 
                  className="w-full h-full object-cover" 
                  alt="Avatar" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDbf0p6tDJMkN9SEuadKfS89zTF8jpJukTn3f3tsH9TjWnDypUvQ4s4HxSHnDWERTxHmbPGAUF0YphjJtSdb2Scn3ec3eiKK4HgxrPP1YniDYjMLP5iSQmF-lMKPImY6AjQozmt2ET7VTvGqUGmiUeADM9eVr4yFfsjy1WNIgTOi7sFmJhVxzLbrbyOmdINI3h2sF5DwXALcT4w1syBPIwzsztWl5Wt55-T8uFzH5DjwIYIttJT7uFBLYo0Cy1vYUFTYjKTGAXrTKCx"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-[#121c2a] truncate max-w-[100px]">{user.fullName}</p>
                <p className="text-[10px] text-[#434655] font-mono">ID: #{user.id.substring(4, 9)}</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="p-1.5 text-[#434655] hover:text-red-600 rounded-lg"
              title="Logout"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Panel */}
      <main className="flex-grow p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full space-y-8">
        
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 pb-2">
          <div>
            <h2 className="text-3xl font-extrabold text-[#121c2a] tracking-tight">Welcome back, {user.fullName.split(' ')[0]}</h2>
            <p className="text-sm font-medium text-[#434655] mt-1 font-mono">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button 
            onClick={() => setShowAppointmentModal(true)}
            className="bg-[#2563eb] hover:bg-[#004ac6] text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] font-bold text-sm w-full sm:w-auto"
            id="btn-new-appointment-dashboard"
          >
            <Plus className="w-4 h-4" />
            New Appointment
          </button>
        </header>

        {/* Bento Grid layout */}
        <div className="grid grid-cols-12 gap-6 items-start">
          
          {/* Quick Action: Diagnostician Triage banner */}
          <div className="col-span-12 lg:col-span-8 bg-[#2563eb] text-white p-7 sm:p-8 rounded-2xl relative overflow-hidden shadow-md group border border-[#2563eb]/20">
            <div className="absolute top-0 right-0 w-1/3 h-full bg-linear-to-r from-transparent to-white/10 pointer-events-none"></div>
            <div className="relative z-10 max-w-lg text-left space-y-4">
              <span className="bg-white/25 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                Diagnostician Triage Assistant
              </span>
              <h3 className="text-2xl font-bold font-headline-md">Feeling unwell? Check your symptoms now.</h3>
              <p className="text-sm opacity-90 leading-relaxed">
                Our responsive virtual triage engine matches symptoms against medical scales to guide patients instantly based on severity.
              </p>
              <button 
                onClick={() => onNavigate('triage')}
                className="bg-white text-[#2563eb] px-6 py-3 rounded-xl text-sm font-bold hover:bg-[#f8f9ff] transition-all flex items-center gap-1.5 shadow-sm group-hover:gap-2.5 mt-2"
                id="dashboard-start-triage-btn"
              >
                Start Symptom Check
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
            {/* Ambient medical graphics overlay */}
            <div className="absolute right-6 bottom-4 opacity-10 pointer-events-none hidden sm:block">
              <Activity className="w-36 h-36" />
            </div>
          </div>

          {/* Profile complete gauge */}
          <div className="col-span-12 lg:col-span-4 bg-white p-7 rounded-2xl shadow-sm border border-[#c3c6d7]/35 h-full flex flex-col justify-between text-left">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className="p-3 bg-[#2563eb]/10 text-[#2563eb] rounded-xl">
                  <CheckCircle className="w-6 h-6" />
                </span>
                <span className="text-[11px] font-bold text-[#006c49] bg-[#6cf8bb]/20 px-3 py-1 rounded-full border border-[#6cf8bb]/40">
                  {user.profileComplete}% Complete
                </span>
              </div>
              <h4 className="text-lg font-bold text-[#121c2a]">Profile Status</h4>
              <p className="text-xs text-[#434655] leading-relaxed">
                Update your gender, DOB, and medical identifiers to maximize diagnostic recommendation accuracy.
              </p>
            </div>
            
            <div className="mt-6 space-y-4.5">
              <div className="w-full bg-[#dee9fc] h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-[#2563eb] h-full transition-all duration-1000"
                  style={{ width: `${user.profileComplete}%` }}
                ></div>
              </div>
              
              <button 
                onClick={() => setShowProfileCompleteModal(true)}
                className="text-[#2563eb] text-xs font-bold hover:underline flex items-center gap-1 mt-1"
                id="complete-profile-trigger"
              >
                Complete profile specifications
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Upcoming scheduled appointment widget */}
          <div className="col-span-12 lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-[#c3c6d7]/35 text-left flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-5">
                <Calendar className="w-5 h-5 text-[#2563eb]" />
                <h4 className="text-xs font-bold text-[#434655] uppercase tracking-wider">Scheduled Consultation</h4>
              </div>
              
              {appointments.filter(appt => appt.status === 'upcoming').length > 0 ? (
                appointments.filter(appt => appt.status === 'upcoming').slice(0, 1).map((appt) => (
                  <div key={appt.id} className="space-y-4 animate-in fade-in">
                    <div className="flex gap-4">
                      <div className="bg-[#eff4ff] px-3.5 py-2.5 rounded-xl text-center flex flex-col justify-center min-w-[64px] border border-[#c3c6d7]/20">
                        <span className="text-[10px] font-bold text-[#2563eb] uppercase tracking-wide">
                          {appt.date.split(' ')[0]}
                        </span>
                        <span className="text-lg font-extrabold text-[#121c2a]">
                          {appt.date.split(' ')[1] || '25'}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-[#121c2a]">{appt.specialty}</p>
                        <p className="text-xs text-[#434655] font-medium">{appt.doctor}</p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#c3c6d7]/20">
                      <div className="flex items-center gap-2 text-xs text-[#434655]">
                        <Clock className="w-4 h-4 text-[#737686]" />
                        <span>{appt.time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#434655]">
                        <MapPin className="w-4 h-4 text-[#737686]" />
                        <span className="truncate max-w-[200px]">{appt.location}</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleCancelAppointment(appt.id, appt.doctor)}
                      className="w-full mt-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Cancel Appointment
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center space-y-3">
                  <AlertCircle className="w-10 h-10 text-[#737686] mx-auto opacity-40" />
                  <p className="text-xs text-[#737686] font-medium">No active appointments scheduled.</p>
                  <button 
                    onClick={() => setShowAppointmentModal(true)}
                    className="text-xs text-[#2563eb] font-bold hover:underline"
                  >
                    Schedule one now
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Recent activities notifications feed */}
          <div className="col-span-12 lg:col-span-8 bg-white p-6 rounded-2xl shadow-sm border border-[#c3c6d7]/35 text-left">
            <div className="flex justify-between items-center mb-5 border-b border-[#c3c6d7]/20 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#2563eb]" />
                <h4 className="text-xs font-bold text-[#434655] uppercase tracking-wider">Clinical Updates & Feed</h4>
              </div>
              <span className="text-[10px] text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full font-bold">
                {activities.length} alert{activities.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="space-y-3 max-h-[294px] overflow-y-auto pr-1">
              {activities.length > 0 ? (
                activities.map((act) => (
                  <div 
                    key={act.id} 
                    className="flex items-start gap-4 p-3.5 rounded-xl hover:bg-[#f8f9ff] border border-transparent hover:border-[#c3c6d7]/35 transition-all text-left animate-in fade-in"
                  >
                    <div className="p-2.5 bg-[#eff4ff] text-[#2563eb] rounded-xl shrink-0">
                      <Activity className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex-grow space-y-1 overflow-hidden">
                      <div className="flex justify-between items-start gap-4">
                        <p className="text-sm font-bold text-[#121c2a] truncate">{act.title}</p>
                        <span className="text-[10px] text-[#737686] shrink-0 font-mono">{act.timestamp}</span>
                      </div>
                      <p className="text-xs text-[#434655] leading-relaxed truncate-2-lines">{act.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-xs text-[#737686] py-12">No recent updates.</p>
              )}
            </div>
          </div>

          {/* Health Snapshot interactive analytics chart */}
          <div className="col-span-12 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-[#c3c6d7]/35 text-left">
            <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 mb-6">
              <div className="text-left">
                <h4 className="text-lg font-bold text-[#121c2a]">Health Snapshot</h4>
                <p className="text-xs sm:text-sm text-[#434655]">Dynamic clinical monitoring log of your logged vitals over time.</p>
              </div>

              {/* Snapshot toggle tabs */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSnapshot('weight')}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    activeSnapshot === 'weight'
                      ? 'bg-[#2563eb] text-white shadow-xs'
                      : 'bg-[#eff4ff] text-[#434655] hover:bg-[#dee9fc]'
                  }`}
                >
                  Weight (kg)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSnapshot('bloodPressure')}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    activeSnapshot === 'bloodPressure'
                      ? 'bg-[#2563eb] text-white shadow-xs'
                      : 'bg-[#eff4ff] text-[#434655] hover:bg-[#dee9fc]'
                  }`}
                >
                  Blood Pressure (mmHg)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSnapshot('heartRate')}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    activeSnapshot === 'heartRate'
                      ? 'bg-[#2563eb] text-white shadow-xs'
                      : 'bg-[#eff4ff] text-[#434655] hover:bg-[#dee9fc]'
                  }`}
                >
                  Heart Rate (bpm)
                </button>

                <button
                  onClick={() => { setVitalType(activeSnapshot); setShowLogVitalModal(true); }}
                  className="px-4 py-2 rounded-full text-xs font-bold bg-[#6cf8bb]/15 border border-[#6cf8bb]/40 text-[#006c49] hover:bg-[#6cf8bb]/30 transition-all flex items-center gap-1 ml-2"
                >
                  <Plus className="w-3 h-3" />
                  Log New
                </button>
              </div>
            </div>

            {/* Custom SVG Bar Chart */}
            <div className="relative bg-[#dee9fc]/20 border border-[#dee9fc]/40 rounded-2xl p-6 h-60 flex flex-col justify-between">
              
              {/* Overlay Label */}
              <div className="flex items-center gap-2 text-xs font-bold text-[#121c2a]">
                <div className="w-3 h-3 bg-[#2563eb] rounded-full"></div>
                <span>
                  {activeSnapshot === 'bloodPressure' ? 'Systolic BP Trend' : activeSnapshot === 'weight' ? 'Weight Log Progress' : 'Resting Heart Rate'}
                </span>
                {activeSnapshot === 'bloodPressure' && (
                  <>
                    <div className="w-3 h-3 bg-[#6cf8bb] rounded-full ml-3"></div>
                    <span className="text-[#006c49]">Diastolic BP</span>
                  </>
                )}
              </div>

              {/* Grid representation bars */}
              {filteredVitals.length > 0 ? (
                <div className="flex justify-between items-end gap-2 sm:gap-4 h-36 pt-4">
                  {filteredVitals.map((vit) => {
                    const primaryVal = vit.systolicValue || vit.value;
                    const primaryHeight = Math.max((primaryVal / maxVal) * 100, 10);
                    
                    const diastolicVal = vit.diastolicValue || 0;
                    const secHeight = Math.max((diastolicVal / maxVal) * 100, 10);

                    return (
                      <div key={vit.id} className="flex-grow flex items-end justify-center gap-1 group/bar relative h-full">
                        {/* Systolic (or main value) */}
                        <div 
                          className="w-full bg-[#2563eb]/25 hover:bg-[#2563eb] transition-all rounded-t-xs"
                          style={{ height: `${primaryHeight}%` }}
                        >
                          {/* Rich Tooltip */}
                          <div className="absolute opacity-0 group-hover/bar:opacity-100 transition-opacity bg-[#121c2a] text-white p-2 rounded-md text-[10px] font-mono bottom-full mb-1 z-30 pointer-events-none shadow-md truncate">
                            {vit.date}: {primaryVal} {activeSnapshot === 'weight' ? 'kg' : activeSnapshot === 'heartRate' ? 'bpm' : 'systolic'}
                            {vit.diastolicValue && ` / ${vit.diastolicValue} diastolic`}
                          </div>
                        </div>

                        {/* Secondary BP graph component */}
                        {activeSnapshot === 'bloodPressure' && vit.diastolicValue && (
                          <div 
                            className="w-full bg-[#6cf8bb]/40 hover:bg-[#00714d] transition-all rounded-t-xs"
                            style={{ height: `${secHeight}%` }}
                          ></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-xs text-[#737686] font-medium italic">
                  No readings logged yet for this category. Click "Log New" above to seed.
                </div>
              )}

              {/* Horizontal Timeline Labels */}
              <div className="flex justify-between text-[10px] text-[#737686] font-mono border-t border-[#c3c6d7]/30 pt-2 shrink-0">
                {filteredVitals.length > 0 ? (
                  filteredVitals.map((v) => (
                    <span key={v.id} className="truncate max-w-[40px] text-center">{v.date}</span>
                  ))
                ) : (
                  <>
                    <span>Sept 14</span>
                    <span>Sept 24</span>
                    <span>Oct 04</span>
                    <span>Oct 14</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER (Using shared styles) */}
      <footer className="w-full md:hidden bg-[#d9e3f6]/40 text-center py-6 border-t border-[#c3c6d7]/30 text-xs text-[#434655]">
        © 2026 MediConnect. All rights reserved.
      </footer>

      {/* ==================== APPOINTMENT BOOKING MODAL ==================== */}
      {showAppointmentModal && (
        <div className="fixed inset-0 bg-[#121c2a]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#c3c6d7] shadow-xl text-left scale-95 md:scale-100 transition-all">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#c3c6d7]/20">
              <h3 className="text-lg font-bold text-[#121c2a] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#2563eb]" />
                Book Consultation
              </h3>
              <button 
                onClick={() => setShowAppointmentModal(false)}
                className="text-xs font-bold text-[#737686] hover:text-[#121c2a]"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#121c2a] uppercase tracking-wider">
                  Medical Specialist Role
                </label>
                <select
                  className="w-full h-11 px-3 rounded-lg border border-[#c3c6d7] bg-white text-sm"
                  value={apptSpecialty}
                  onChange={(e) => {
                    setApptSpecialty(e.target.value);
                    if (e.target.value === 'Cardiology Review') {
                      setApptDoctor('Dr. James Okoro');
                    } else if (e.target.value === 'Pediatrics Outreach') {
                      setApptDoctor('Dr. Grace Mwangi');
                    } else {
                      setApptDoctor('Dr. Helena Silva');
                    }
                  }}
                >
                  <option value="General Consultation">General Consultation</option>
                  <option value="Cardiology Review">Cardiology Review</option>
                  <option value="Pediatrics Outreach">Pediatrics Outreach</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#121c2a] uppercase tracking-wider">
                  Assigned Expert
                </label>
                <input
                  type="text"
                  className="w-full h-11 px-3 rounded-lg bg-slate-50 border border-[#c3c6d7] text-sm text-[#434655] font-medium"
                  value={apptDoctor}
                  readOnly
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#121c2a] uppercase tracking-wider">
                  Preferred Date
                </label>
                <input
                  type="date"
                  className="w-full h-11 px-3 rounded-lg border border-[#c3c6d7] text-sm"
                  value={apptDate}
                  onChange={(e) => setApptDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#121c2a] uppercase tracking-wider">
                  Available Slots
                </label>
                <select
                  className="w-full h-11 px-3 rounded-lg border border-[#c3c6d7] bg-white text-sm"
                  value={apptTime}
                  onChange={(e) => setApptTime(e.target.value)}
                >
                  <option value="10:30 AM — 11:15 AM">10:30 AM — 11:15 AM</option>
                  <option value="02:00 PM — 02:45 PM">02:00 PM — 02:45 PM</option>
                  <option value="04:15 PM — 05:00 PM">04:15 PM — 05:00 PM</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-[#2563eb] text-white py-3 rounded-xl font-bold hover:bg-[#004ac6] transition-all shadow-md active:scale-[0.98] mt-4"
              >
                Schedule Appointment Slot
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== VITAL LOG ENTRY MODAL ==================== */}
      {showLogVitalModal && (
        <div className="fixed inset-0 bg-[#121c2a]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#c3c6d7] shadow-xl text-left scale-95 md:scale-100 transition-all">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#c3c6d7]/20">
              <h3 className="text-lg font-bold text-[#121c2a] flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                Log Daily Vitals
              </h3>
              <button 
                onClick={() => setShowLogVitalModal(false)}
                className="text-xs font-bold text-[#737686] hover:text-[#121c2a]"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleLogVitals} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#121c2a] uppercase tracking-wider">
                  Diagnostic Parameter
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => { setVitalType('weight'); setSingleValue('72'); }}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      vitalType === 'weight'
                        ? 'bg-[#2563eb]/10 border-[#2563eb] text-[#2563eb]'
                        : 'border-[#c3c6d7] hover:bg-[#f8f9ff] text-[#434655]'
                    }`}
                  >
                    Weight (kg)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setVitalType('bloodPressure'); }}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      vitalType === 'bloodPressure'
                        ? 'bg-[#2563eb]/10 border-[#2563eb] text-[#2563eb]'
                        : 'border-[#c3c6d7] hover:bg-[#f8f9ff] text-[#434655]'
                    }`}
                  >
                    BP (mmHg)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setVitalType('heartRate'); setSingleValue('75'); }}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      vitalType === 'heartRate'
                        ? 'bg-[#2563eb]/10 border-[#2563eb] text-[#2563eb]'
                        : 'border-[#c3c6d7] hover:bg-[#f8f9ff] text-[#434655]'
                    }`}
                  >
                    Heart (bpm)
                  </button>
                </div>
              </div>

              {vitalType === 'bloodPressure' ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#121c2a]" htmlFor="input-systolic">
                      Systolic (top value)
                    </label>
                    <input
                      type="number"
                      id="input-systolic"
                      min="70"
                      max="220"
                      className="w-full h-11 px-3 rounded-lg border border-[#c3c6d7]"
                      value={systolicValue}
                      onChange={(e) => setSystolicValue(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#121c2a]" htmlFor="input-diastolic">
                      Diastolic (bottom value)
                    </label>
                    <input
                      type="number"
                      id="input-diastolic"
                      min="40"
                      max="140"
                      className="w-full h-11 px-3 rounded-lg border border-[#c3c6d7]"
                      value={diastolicValue}
                      onChange={(e) => setDiastolicValue(e.target.value)}
                      required
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#121c2a]" htmlFor="input-vital-val">
                    Logged Value ({vitalType === 'weight' ? 'kg' : 'bpm'})
                  </label>
                  <input
                    type="number"
                    id="input-vital-val"
                    step="0.1"
                    className="w-full h-11 px-3 rounded-lg border border-[#c3c6d7]"
                    value={singleValue}
                    onChange={(e) => setSingleValue(e.target.value)}
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-[#2563eb] text-white py-3 rounded-xl font-bold hover:bg-[#004ac6] transition-all shadow-md active:scale-[0.98] mt-4"
              >
                Save Record Entry
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== COMPLETE PROFILE SPECIFICATIONS MODAL ==================== */}
      {showProfileCompleteModal && (
        <div className="fixed inset-0 bg-[#121c2a]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#c3c6d7] shadow-xl text-left scale-95 md:scale-100 transition-all">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#c3c6d7]/20">
              <h3 className="text-lg font-bold text-[#121c2a] flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-[#2563eb]" />
                Complete Personal File
              </h3>
              <button 
                onClick={() => setShowProfileCompleteModal(false)}
                className="text-xs font-bold text-[#737686] hover:text-[#121c2a]"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="space-y-1.5 font-sans">
                <p className="text-xs text-[#434655] leading-relaxed mb-4">
                  Provide these supplementary demographic fields to update your patient registry and help physicians prioritize urgent cases.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#121c2a]" htmlFor="profile-pref-gender">
                  Biological Gender/Sex
                </label>
                <select
                  id="profile-pref-gender"
                  className="w-full h-11 px-3 rounded-lg border border-[#c3c6d7] bg-white text-sm"
                  value={profileGender}
                  onChange={(e) => setProfileGender(e.target.value)}
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other / Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#121c2a]" htmlFor="profile-dob">
                  Date of Birth
                </label>
                <input
                  type="date"
                  id="profile-dob"
                  className="w-full h-11 px-3 rounded-lg border border-[#c3c6d7] text-sm"
                  value={profileDOB}
                  onChange={(e) => setProfileDOB(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#121c2a]" htmlFor="profile-phone-edit">
                  Primary Mobile Phone
                </label>
                <input
                  type="tel"
                  id="profile-phone-edit"
                  className="w-full h-11 px-3 rounded-lg border border-[#c3c6d7] text-sm"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#2563eb] text-white py-3 rounded-xl font-bold hover:bg-[#004ac6] transition-all shadow-md active:scale-[0.98] mt-4"
              >
                Save Patient File Record
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
