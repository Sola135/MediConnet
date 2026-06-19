import { useState } from 'react';
import { 
  Activity, Calendar, MessageSquare, BookOpen, Bell, User as UserIcon, HelpCircle, 
  ArrowLeft, ArrowRight, UserCircle, AlertTriangle, Hospital, Video, Info, PhoneCall, ChevronRight, LogOut
} from 'lucide-react';
import { User, TriageSubmission, ActivityLog } from '../types';

interface SymptomTriageProps {
  user: User;
  onNavigate: (view: 'landing' | 'auth' | 'dashboard' | 'triage') => void;
  onLogout: () => void;
}

export default function SymptomTriage({ user, onNavigate, onLogout }: SymptomTriageProps) {
  const [step, setStep] = useState<number>(1);
  const [pregnancy, setPregnancy] = useState<string>('no');
  const [fever, setFever] = useState<string>('no');
  
  // Custom symptoms check
  const [symptoms, setSymptoms] = useState({
    dryCough: false,
    bodyAches: false,
    headache: false,
    fatigue: false,
    lossTaste: false,
    soreThroat: false,
    chestPain: false,
    shortBreath: false,
  });

  const [painLevel, setPainLevel] = useState<number>(1);

  const handleSymptomToggle = (symptomKey: keyof typeof symptoms) => {
    setSymptoms(prev => ({
      ...prev,
      [symptomKey]: !prev[symptomKey]
    }));
  };

  const getUrgency = (): 'low' | 'moderate' | 'high' => {
    if (symptoms.chestPain || symptoms.shortBreath || painLevel >= 8) {
      return 'high';
    }
    if (fever === 'yes' || symptoms.dryCough || symptoms.bodyAches || painLevel >= 4) {
      return 'moderate';
    }
    return 'low';
  };

  const submitTriage = () => {
    const urgency = getUrgency();
    let recommendation = '';
    
    if (urgency === 'high') {
      recommendation = "Seek immediate clinical guidance at St. Mary's General Hospital or contact local emergency services.";
    } else if (urgency === 'moderate') {
      recommendation = "We recommend a remote tele-health review or booking an outpatient clinic appointment within 24 hours.";
    } else {
      recommendation = "Symptoms look mild. Rest, stay hydrated, monitor yourself, and log vitals regularly.";
    }

    const selectedList: string[] = [];
    Object.entries(symptoms).forEach(([key, val]) => {
      if (val) selectedList.push(key);
    });

    const newSubmission: TriageSubmission = {
      id: 'tri_' + Date.now(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      pregnancyStatus: pregnancy,
      hasFever: fever,
      selectedSymptoms: selectedList,
      painLevel: painLevel,
      urgency: urgency,
      recommendation: recommendation
    };

    // Save to local storage submissions history
    const historyJson = localStorage.getItem('mediconnect_triage_submissions');
    const existingHistory: TriageSubmission[] = historyJson ? JSON.parse(historyJson) : [];
    existingHistory.unshift(newSubmission);
    localStorage.setItem('mediconnect_triage_submissions', JSON.stringify(existingHistory));

    // Append activity
    const activityJson = localStorage.getItem('mediconnect_activities');
    const activities: ActivityLog[] = activityJson ? JSON.parse(activityJson) : [];
    activities.unshift({
      id: 'act_' + Date.now(),
      title: 'Triage Survey Completed',
      description: `Urgency checked: ${urgency.toUpperCase()}.`,
      timestamp: 'Just now',
      type: 'triage'
    });
    localStorage.setItem('mediconnect_activities', JSON.stringify(activities));

    setStep(4);
  };

  const getStepLabel = () => {
    switch (step) {
      case 1: return "Step 1 of 4: Initial Profile";
      case 2: return "Step 2 of 4: Symptoms & Feelings";
      case 3: return "Step 3 of 4: Pain & Intensity";
      case 4: return "Step 4 of 4: Recommendation Check";
      default: return "";
    }
  };

  const getProgressWidth = () => {
    return (step / 4) * 100;
  };

  const handleNext = () => {
    if (step === 3) {
      submitTriage();
    } else if (step < 4) {
      setStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
    }
  };

  return (
    <div className="bg-[#f8f9ff] text-[#121c2a] min-h-screen flex flex-col md:flex-row">
      {/* SideNavBar (Left Sidebar consistent structure) */}
      <nav className="w-full md:w-64 bg-[#eff4ff] border-r border-[#c3c6d7]/40 flex flex-col justify-between py-6 px-4 shrink-0">
        <div className="space-y-8">
          <div className="px-4 text-left">
            <h1 className="text-xl font-bold text-[#004ac6] tracking-tight">MediConnect</h1>
            <p className="text-xs text-[#434655] font-medium mt-1">Patient Portal</p>
          </div>
          
          <div className="space-y-1.5">
            <button 
              onClick={() => onNavigate('dashboard')} 
              className="w-full text-left font-semibold text-sm px-4 py-3 text-[#434655] hover:bg-[#dee9fc] hover:text-[#004ac6] rounded-xl transition-all flex items-center gap-3"
            >
              <Activity className="w-5 h-5" />
              Dashboard
            </button>
            <button 
              onClick={() => onNavigate('dashboard')} 
              className="w-full text-left font-semibold text-sm px-4 py-3 text-[#434655] hover:bg-[#dee9fc] hover:text-[#004ac6] rounded-xl transition-all flex items-center gap-3"
            >
              <Calendar className="w-5 h-5" />
              Appointments
            </button>
            <button 
              onClick={() => onNavigate('triage')} 
              className="w-full text-left font-semibold text-sm px-4 py-3 bg-[#2563eb] text-white rounded-xl flex items-center gap-3 shadow-md"
            >
              <ClipboardCheckIcon />
              Triage Check
            </button>
            <button 
              onClick={() => onNavigate('dashboard')} 
              className="w-full text-left font-semibold text-sm px-4 py-3 text-[#434655] hover:bg-[#dee9fc] hover:text-[#004ac6] rounded-xl transition-all flex items-center gap-3"
            >
              <Bell className="w-5 h-5" />
              Notifications
            </button>
          </div>
        </div>

        <div className="space-y-4 pt-6">
          <div className="p-4 bg-[#2563eb] text-white rounded-xl text-left">
            <p className="text-xs opacity-75 font-medium uppercase tracking-wide">Help Desk</p>
            <p className="text-sm font-bold mt-0.5">24/7 Support Active</p>
            <p className="text-xs opacity-80 mt-1 font-mono">1-800-MEDI-HELP</p>
          </div>

          <div className="p-3 bg-[#dee9fc] rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-left">
              <UserCircle className="w-8 h-8 text-[#004ac6]" />
              <div>
                <p className="text-xs font-bold text-[#121c2a] truncate max-w-[100px]">{user.fullName}</p>
                <p className="text-[10px] text-[#434655] font-mono">ID: #{user.id.substring(4, 9)}</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="p-1 text-[#434655] hover:text-red-600 rounded"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow p-6 md:p-12 overflow-y-auto max-w-5xl mx-auto w-full flex flex-col items-center">
        {/* Step Header */}
        <header className="w-full max-w-3xl mb-10 text-left">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-extrabold text-[#004ac6] tracking-tight">Symptom Triage</h1>
            <button 
              onClick={() => onNavigate('dashboard')}
              className="text-xs font-bold text-[#2563eb] hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" />
              Exit to Dashboard
            </button>
          </div>
          <p className="text-sm sm:text-base text-[#434655] max-w-2xl leading-relaxed">
            Answer a few brief questions about how you're feeling. We'll help guide you to the right level of care, though this is not a formal medical diagnosis.
          </p>

          {/* Stepper progress indicator */}
          <div className="mt-8">
            <div className="flex justify-between items-center mb-2.5">
              <span className="text-xs font-bold text-[#2563eb] uppercase tracking-wider">
                {getStepLabel()}
              </span>
              <span className="text-xs font-bold text-[#434655]">
                {Math.round(getProgressWidth())}%
              </span>
            </div>
            <div className="w-full bg-[#dee9fc] h-3 rounded-full overflow-hidden">
              <div 
                className="bg-[#2563eb] h-full transition-all duration-300"
                style={{ width: `${getProgressWidth()}%` }}
              ></div>
            </div>
          </div>
        </header>

        {/* Triage Container Card */}
        <div className="w-full max-w-3xl bg-white rounded-2xl p-8 border border-[#c3c6d7]/30 shadow-sm text-left">
          {step === 1 && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <h2 className="text-xl font-bold flex items-center gap-2.5 text-[#121c2a]">
                <UserIcon className="w-5 h-5 text-[#2563eb]" />
                Basic Information
              </h2>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[#121c2a]" htmlFor="pregnancy-select">
                    Are you currently pregnant?
                  </label>
                  <select
                    className="w-full h-12 px-4 rounded-xl border border-[#c3c6d7] bg-[#f8f9ff] text-sm text-[#121c2a] outline-none focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-all"
                    id="pregnancy-select"
                    value={pregnancy}
                    onChange={(e) => setPregnancy(e.target.value)}
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="not-applicable">Not Applicable</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-semibold text-[#121c2a]">
                    Do you currently experience a fever or chills?
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${
                      fever === 'yes' ? 'bg-[#2563eb]/5 border-[#2563eb]' : 'border-[#c3c6d7] hover:bg-[#f8f9ff]'
                    }`}>
                      <input
                        type="radio"
                        name="fever"
                        className="w-5.5 h-5.5 text-[#2563eb] focus:ring-[#2563eb]"
                        checked={fever === 'yes'}
                        onChange={() => setFever('yes')}
                      />
                      <span className="text-sm font-semibold text-[#121c2a]">Yes</span>
                    </label>

                    <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${
                      fever === 'no' ? 'bg-[#2563eb]/5 border-[#2563eb]' : 'border-[#c3c6d7] hover:bg-[#f8f9ff]'
                    }`}>
                      <input
                        type="radio"
                        name="fever"
                        className="w-5.5 h-5.5 text-[#2563eb] focus:ring-[#2563eb]"
                        checked={fever === 'no'}
                        onChange={() => setFever('no')}
                      />
                      <span className="text-sm font-semibold text-[#121c2a]">No</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <h2 className="text-xl font-bold flex items-center gap-2.5 text-[#121c2a]">
                <Activity className="w-5 h-5 text-[#2563eb]" />
                Symptoms & Feelings
              </h2>

              <p className="text-xs sm:text-sm text-[#434655]">
                Select all checkboxes that match what you are feeling right now:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <label className={`flex items-center gap-3.5 p-4 border rounded-xl cursor-pointer transition-all ${
                  symptoms.dryCough ? 'bg-[#2563eb]/5 border-[#2563eb] ring-1 ring-[#2563eb]' : 'border-[#c3c6d7]/60 hover:bg-[#f8f9ff]'
                }`}>
                  <input
                    type="checkbox"
                    className="rounded text-[#2563eb] focus:ring-[#2563eb] w-5 h-5"
                    checked={symptoms.dryCough}
                    onChange={() => handleSymptomToggle('dryCough')}
                  />
                  <span className="text-sm text-[#121c2a] font-medium">Dry Cough</span>
                </label>

                <label className={`flex items-center gap-3.5 p-4 border rounded-xl cursor-pointer transition-all ${
                  symptoms.bodyAches ? 'bg-[#2563eb]/5 border-[#2563eb] ring-1 ring-[#2563eb]' : 'border-[#c3c6d7]/60 hover:bg-[#f8f9ff]'
                }`}>
                  <input
                    type="checkbox"
                    className="rounded text-[#2563eb] focus:ring-[#2563eb] w-5 h-5"
                    checked={symptoms.bodyAches}
                    onChange={() => handleSymptomToggle('bodyAches')}
                  />
                  <span className="text-sm text-[#121c2a] font-medium">Body Aches</span>
                </label>

                <label className={`flex items-center gap-3.5 p-4 border rounded-xl cursor-pointer transition-all ${
                  symptoms.headache ? 'bg-[#2563eb]/5 border-[#2563eb] ring-1 ring-[#2563eb]' : 'border-[#c3c6d7]/60 hover:bg-[#f8f9ff]'
                }`}>
                  <input
                    type="checkbox"
                    className="rounded text-[#2563eb] focus:ring-[#2563eb] w-5 h-5"
                    checked={symptoms.headache}
                    onChange={() => handleSymptomToggle('headache')}
                  />
                  <span className="text-sm text-[#121c2a] font-medium">Headache</span>
                </label>

                <label className={`flex items-center gap-3.5 p-4 border rounded-xl cursor-pointer transition-all ${
                  symptoms.fatigue ? 'bg-[#2563eb]/5 border-[#2563eb] ring-1 ring-[#2563eb]' : 'border-[#c3c6d7]/60 hover:bg-[#f8f9ff]'
                }`}>
                  <input
                    type="checkbox"
                    className="rounded text-[#2563eb] focus:ring-[#2563eb] w-5 h-5"
                    checked={symptoms.fatigue}
                    onChange={() => handleSymptomToggle('fatigue')}
                  />
                  <span className="text-sm text-[#121c2a] font-medium">Fatigue</span>
                </label>

                <label className={`flex items-center gap-3.5 p-4 border rounded-xl cursor-pointer transition-all ${
                  symptoms.lossTaste ? 'bg-[#2563eb]/5 border-[#2563eb] ring-1 ring-[#2563eb]' : 'border-[#c3c6d7]/60 hover:bg-[#f8f9ff]'
                }`}>
                  <input
                    type="checkbox"
                    className="rounded text-[#2563eb] focus:ring-[#2563eb] w-5 h-5"
                    checked={symptoms.lossTaste}
                    onChange={() => handleSymptomToggle('lossTaste')}
                  />
                  <span className="text-sm text-[#121c2a] font-medium">Loss of Taste/Smell</span>
                </label>

                <label className={`flex items-center gap-3.5 p-4 border rounded-xl cursor-pointer transition-all ${
                  symptoms.soreThroat ? 'bg-[#2563eb]/5 border-[#2563eb] ring-1 ring-[#2563eb]' : 'border-[#c3c6d7]/60 hover:bg-[#f8f9ff]'
                }`}>
                  <input
                    type="checkbox"
                    className="rounded text-[#2563eb] focus:ring-[#2563eb] w-5 h-5"
                    checked={symptoms.soreThroat}
                    onChange={() => handleSymptomToggle('soreThroat')}
                  />
                  <span className="text-sm text-[#121c2a] font-medium">Sore Throat</span>
                </label>

                <label className={`flex items-center gap-3.5 p-4 border rounded-xl cursor-pointer transition-all ${
                  symptoms.chestPain ? 'bg-red-50 border-red-300 ring-1 ring-red-400' : 'border-[#c3c6d7]/60 hover:bg-[#f8f9ff]'
                }`}>
                  <input
                    type="checkbox"
                    className="rounded text-red-600 focus:ring-red-500 w-5 h-5"
                    checked={symptoms.chestPain}
                    onChange={() => handleSymptomToggle('chestPain')}
                  />
                  <span className="text-sm text-[#121c2a] font-bold text-red-700">Heavy Chest Pain</span>
                </label>

                <label className={`flex items-center gap-3.5 p-4 border rounded-xl cursor-pointer transition-all ${
                  symptoms.shortBreath ? 'bg-red-50 border-red-300 ring-1 ring-red-400' : 'border-[#c3c6d7]/60 hover:bg-[#f8f9ff]'
                }`}>
                  <input
                    type="checkbox"
                    className="rounded text-red-600 focus:ring-red-500 w-5 h-5"
                    checked={symptoms.shortBreath}
                    onChange={() => handleSymptomToggle('shortBreath')}
                  />
                  <span className="text-sm text-[#121c2a] font-bold text-red-700">Shortness of Breath</span>
                </label>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <h2 className="text-xl font-bold flex items-center gap-2.5 text-[#121c2a]">
                <Activity className="w-5 h-5 text-[#2563eb]" />
                Pain & Intensity
              </h2>

              <div className="space-y-6">
                <label className="text-sm font-semibold text-[#121c2a]" htmlFor="pain-slider">
                  On a scale of 1-10, what is your current pain level?
                </label>
                
                <div className="px-2 pt-2">
                  <input
                    type="range"
                    id="pain-slider"
                    min="1"
                    max="10"
                    className="w-full h-2.5 bg-[#dee9fc] rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                    value={painLevel}
                    onChange={(e) => setPainLevel(parseInt(e.target.value))}
                  />
                  
                  <div className="flex justify-between items-center mt-5">
                    <span className="text-xs text-[#737686] font-medium">1 (Mild/None)</span>
                    <span className={`text-3xl font-extrabold ${painLevel >= 8 ? 'text-red-600' : painLevel >= 5 ? 'text-[#ff741a]' : 'text-[#2563eb]'}`}>
                      {painLevel}
                    </span>
                    <span className="text-xs text-[#737686] font-medium">10 (Severe Pain)</span>
                  </div>
                </div>

                <div className="p-4.5 bg-[#dee9fc]/40 border border-[#dee9fc] rounded-xl flex items-start gap-3.5">
                  <Info className="w-5.5 h-5.5 text-[#005a82] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#434655] leading-relaxed">
                    Heavy chest pain, severe breathing limitations, visual blockage, or fainting should be treated as an immediate clinical emergency. If this applies, consult emergency help instantly.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-in zoom-in-95 duration-400">
              {getUrgency() === 'high' ? (
                <div className="text-center py-6">
                  <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-red-200">
                    <AlertTriangle className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-bold text-red-600 mb-2 font-display-lg">High Urgency Detected</h2>
                  <p className="text-sm text-[#434655] mb-8 max-w-sm mx-auto">
                    Based on your reported symptoms or chest pain indicators, we recommend seeking medical attention promptly.
                  </p>

                  <div className="bg-[#dee9fc]/40 border border-[#dee9fc] p-6 rounded-2xl text-left mb-8 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#434655] uppercase tracking-wider">Recommended Facility</span>
                      <span className="bg-red-100 text-red-700 border border-red-200 px-3 py-1 rounded-full text-[11px] font-bold">
                        Emergency Care
                      </span>
                    </div>

                    <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-[#c3c6d7]/40 shadow-xs">
                      <div className="w-12 h-12 bg-[#2563eb]/10 text-[#2563eb] rounded-xl flex items-center justify-center">
                        <Hospital className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#121c2a]">St. Mary's General Hospital</p>
                        <p className="text-xs text-[#737686]">0.8 miles away • Open 24/7 • Low wait times</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button 
                      onClick={() => onNavigate('dashboard')}
                      className="bg-[#2563eb] text-white py-3.5 px-6 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#004ac6] transition-all"
                    >
                      <Hospital className="w-4 h-4" />
                      Book Facility Visit
                    </button>
                    <button 
                      onClick={() => onNavigate('dashboard')}
                      className="bg-white border border-[#c3c6d7] text-[#121c2a] py-3.5 px-6 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#f8f9ff]"
                    >
                      <Video className="w-4 h-4" />
                      Get Telehealth Consultation
                    </button>
                  </div>
                </div>
              ) : getUrgency() === 'moderate' ? (
                <div className="text-center py-6">
                  <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-orange-200">
                    <AlertTriangle className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-bold text-orange-600 mb-2 font-display-lg">Moderate Urgency</h2>
                  <p className="text-sm text-[#434655] mb-8 max-w-sm mx-auto">
                    We recommend arranging a telehealth consultation with a primary practitioner within 24 hours.
                  </p>

                  <div className="bg-[#dee9fc]/40 border border-[#dee9fc] p-6 rounded-2xl text-left mb-8 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#434655] uppercase tracking-wider">Recommended Practitioner</span>
                      <span className="bg-orange-100 text-orange-700 border border-orange-200 px-3 py-1 rounded-full text-[11px] font-bold">
                        Tele-Consultation
                      </span>
                    </div>

                    <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-[#c3c6d7]/40 shadow-xs">
                      <div className="w-12 h-12 bg-[#2563eb]/10 text-orange-600 rounded-xl flex items-center justify-center">
                        <Video className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#121c2a]">Dr. Grace Mwangi</p>
                        <p className="text-xs text-[#737686]">Available in 15 minutes • Online video link</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button 
                      onClick={() => onNavigate('dashboard')}
                      className="bg-[#2563eb] text-white py-3.5 px-6 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#004ac6] transition-all"
                    >
                      <Video className="w-4 h-4" />
                      Consult Dr. Grace Mwangi
                    </button>
                    <button 
                      onClick={() => onNavigate('dashboard')}
                      className="bg-white border border-[#c3c6d7] text-[#121c2a] py-3.5 px-6 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#f8f9ff]"
                    >
                      <Calendar className="w-4 h-4" />
                      Schedule Outpatient Booking
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="w-20 h-20 bg-green-100 text-[#006c49] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-green-200">
                    <CheckCircleIcon />
                  </div>
                  <h2 className="text-2xl font-bold text-[#006c49] mb-2 font-display-lg">Low Urgency Detected</h2>
                  <p className="text-sm text-[#434655] mb-8 max-w-sm mx-auto">
                    Your symptoms seem mild. Rest, keep hydrated, and log vital stats periodically. 
                  </p>

                  <div className="bg-[#dee9fc]/40 border border-[#dee9fc] p-4 rounded-xl text-left text-xs text-[#434655] leading-relaxed mb-8">
                    Remember: this is not a clinical medical alternative. If you undergo difficulty breathing, chest tightness, or notice worsening pain levels, do not wait – consult healthcare centers immediately.
                  </div>

                  <button 
                    onClick={() => onNavigate('dashboard')}
                    className="bg-[#2563eb] text-white py-3 px-8 rounded-xl font-bold hover:bg-[#004ac6] transition-all"
                  >
                    Back to Dashboard
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Stepper buttons (hidden on final result step) */}
          {step < 4 && (
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-[#c3c6d7]/40">
              <button
                type="button"
                onClick={handleBack}
                className={`py-3 px-6 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                  step === 1 ? 'invisible' : 'text-[#434655] hover:text-[#2563eb] hover:bg-[#dee9fc]/40'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              
              <button
                type="button"
                onClick={handleNext}
                className="bg-[#2563eb] text-white py-3 px-8 rounded-xl text-sm font-semibold hover:bg-[#004ac6] transition-all flex items-center gap-2 shadow-xs"
              >
                {step === 3 ? "Submit Assessment" : "Next Step"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Supporting stats section (Hidden on step 4 recommendation check for cleaner focus) */}
        {step < 4 && (
          <section className="w-full max-w-3xl mt-12 grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 bg-[#2563eb] text-white p-8 rounded-3xl relative overflow-hidden shadow-xs text-left">
              <div className="relative z-10 space-y-4">
                <h3 className="text-lg font-bold">Talk to a Nurse Now</h3>
                <p className="text-xs opacity-90 leading-relaxed max-w-sm">
                  If you are worried or feel uncertain about your symptoms, registered clinicians are available 24/7 for a quick phone consultation.
                </p>
                <a 
                  href="tel:18006334435"
                  className="inline-flex bg-white text-[#2563eb] px-5 py-2.5 rounded-xl text-xs font-bold items-center gap-2 shadow-xs hover:scale-103 transition-transform"
                >
                  <PhoneCall className="w-4 h-4" />
                  1-800-MEDI-HELP
                </a>
              </div>
              <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
                <Activity className="w-48 h-48" />
              </div>
            </div>

            <div className="md:col-span-5 bg-white p-6 rounded-3xl border border-[#c3c6d7]/40 shadow-2xs flex flex-col justify-between text-left">
              <div>
                <h3 className="text-sm font-bold text-[#121c2a] mb-1">Estimated Wait Times</h3>
                <p className="text-[10px] text-[#434655] mb-5">Current outpatient averages to get matched with active nurse reviews.</p>
                
                <div className="space-y-4.5">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-[#121c2a]">City Health Center</span>
                      <span className="text-[#006c49]">15 min</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#dee9fc] rounded-full overflow-hidden">
                      <div className="bg-[#6cf8bb] h-full w-1/4"></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-[#121c2a]">Lakeside Urgent Care</span>
                      <span className="text-amber-600">45 min</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#dee9fc] rounded-full overflow-hidden">
                      <div className="bg-[#ffab1a] h-full w-3/4"></div>
                    </div>
                  </div>
                </div>
              </div>

              <a className="text-[#2563eb] font-bold text-xs mt-6 flex items-center gap-1 hover:underline" href="#">
                View all nearby facilities 
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>
        )}
      </main>

      {/* Mini Footer */}
      <footer className="md:ml-64 bg-[#d9e3f6]/40 border-t border-[#c3c6d7]/30 py-6 px-6 text-center text-xs text-[#434655] md:hidden">
        © 2026 MediConnect. All rights reserved.
      </footer>
    </div>
  );
}

// Custom icons to avoid Lucide import warnings
function ClipboardCheckIcon() {
  return (
    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg className="w-10 h-10 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
