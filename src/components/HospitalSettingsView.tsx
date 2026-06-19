import { useState, FormEvent } from 'react';
import { 
  Settings, Building2, Lock, ShieldAlert, BellRing, Smartphone, 
  Clock, CheckCircle, Save, Info, Users, UserCheck, KeyRound 
} from 'lucide-react';

interface HospitalProfileSettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  workingHours: string;
}

export default function HospitalSettingsView() {
  const [hospitalProfile, setHospitalProfile] = useState<HospitalProfileSettings>({
    name: 'MediConnect General Hospital Wing',
    address: '450 Clinical Avenue, Building A-C, Metropolis Metro',
    phone: '+1 (112) 555-0100',
    email: 'admin.support@mediconnect.com',
    workingHours: '08:00 AM — 08:30 PM (Mon-Fri) • Emergency: 24/7'
  });

  const [pwOld, setPwOld] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');

  // Preference switches
  const [prefEmailNotifications, setPrefEmailNotifications] = useState(true);
  const [prefSmsNotifications, setPrefSmsNotifications] = useState(true);
  const [prefTriageRedirectAlert, setPrefTriageRedirectAlert] = useState(true);

  const [isSavedProfileFlash, setIsSavedProfileFlash] = useState(false);
  const [isSavedPasswordFlash, setIsSavedPasswordFlash] = useState(false);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    setIsSavedProfileFlash(true);
    setTimeout(() => {
      setIsSavedProfileFlash(false);
    }, 2000);
  };

  const handleSavePassword = (e: FormEvent) => {
    e.preventDefault();
    if (!pwOld || !pwNew) {
      alert('Kindly fill active password inputs.');
      return;
    }
    if (pwNew !== pwConfirm) {
      alert('Confirmation password key mismatch.');
      return;
    }
    
    setIsSavedPasswordFlash(true);
    setPwOld('');
    setPwNew('');
    setPwConfirm('');
    setTimeout(() => {
      setIsSavedPasswordFlash(false);
    }, 2000);
  };

  const adminUsersList = [
    { name: 'Dr. Michael Vance (Chief Medical Officer)', role: 'Facility Chief Administrator', active: true },
    { name: 'Sarah Mitchell (EHR Supervisor)', role: 'Case Record Officer', active: true },
    { name: 'Dr. Sarah Jenkins', role: 'Department Head Access', active: true },
    { name: 'Triage Automated Routing Gate', role: 'System Integration Bot', active: true },
  ];

  return (
    <div className="space-y-6">
      
      {/* settings core blocks splitscreen layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left column: profile metadata adjustments */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-50 pb-3">
            <Building2 className="h-5 w-5 text-indigo-500" />
            <h4 className="text-sm font-bold text-slate-800">Hospital Facility Credentials</h4>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Facility Professional Name</label>
                <input 
                  type="text" 
                  value={hospitalProfile.name}
                  onChange={(e) => setHospitalProfile({ ...hospitalProfile, name: e.target.value })}
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-slate-500 font-bold mb-1">Operations Working Hours Overview</label>
                <input 
                  type="text" 
                  value={hospitalProfile.workingHours}
                  onChange={(e) => setHospitalProfile({ ...hospitalProfile, workingHours: e.target.value })}
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-1">Facility Address coordinates</label>
              <input 
                type="text" 
                value={hospitalProfile.address}
                onChange={(e) => setHospitalProfile({ ...hospitalProfile, address: e.target.value })}
                required
                className="w-full px-3 py-1.8 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Contact Office Phone</label>
                <input 
                  type="text" 
                  value={hospitalProfile.phone}
                  onChange={(e) => setHospitalProfile({ ...hospitalProfile, phone: e.target.value })}
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-slate-500 font-bold mb-1">Administrative Email Portal</label>
                <input 
                  type="email" 
                  value={hospitalProfile.email}
                  onChange={(e) => setHospitalProfile({ ...hospitalProfile, email: e.target.value })}
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-50 flex justify-end">
              <button 
                type="submit" 
                className="px-4 py-2 bg-blue-600 hover:bg-blue-750 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center space-x-1"
              >
                {isSavedProfileFlash ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-white" />
                    <span>Metadata Saved!</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Update Hospital Profile</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* User management and credentials registry list */}
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <div className="flex items-center space-x-2 pb-2">
              <Users className="h-5 w-5 text-blue-500" />
              <h4 className="text-sm font-bold text-slate-800">Administrative Permission Groups</h4>
            </div>
            
            <div className="space-y-2 text-xs">
              {adminUsersList.map((usr, i) => (
                <div key={i} className="p-3 border border-slate-50 bg-[#fafbfe]/55 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <strong className="text-slate-800">{usr.name}</strong>
                    <span className="block text-[10px] text-slate-450 italic">{usr.role}</span>
                  </div>
                  <span className="inline-flex items-center space-x-1 font-bold text-[10px] text-emerald-600">
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>ACTIVE</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: password resets & preferences switches */}
        <div className="space-y-6">
          
          {/* Password modifier */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-50 pb-3">
              <KeyRound className="h-5 w-5 text-indigo-500" />
              <h4 className="text-sm font-bold text-slate-800">Operational security keys</h4>
            </div>

            <form onSubmit={handleSavePassword} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Old system Password</label>
                <input 
                  type="password" 
                  value={pwOld}
                  onChange={(e) => setPwOld(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-slate-500 font-bold mb-1">New password Key</label>
                <input 
                  type="password" 
                  value={pwNew}
                  onChange={(e) => setPwNew(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-slate-500 font-bold mb-1">Confirm new password Key</label>
                <input 
                  type="password" 
                  value={pwConfirm}
                  onChange={(e) => setPwConfirm(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <button 
                type="submit" 
                className="w-full py-2 bg-slate-850 hover:bg-slate-900 text-white rounded-xl font-bold transition-all flex items-center justify-center space-x-1"
              >
                {isSavedPasswordFlash ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-white" />
                    <span>Password updated!</span>
                  </>
                ) : (
                  <span>Commit password refresh</span>
                )}
              </button>
            </form>
          </div>

          {/* alerts preferences */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-50 pb-3">
              <Settings className="h-5 w-5 text-indigo-500" />
              <h4 className="text-sm font-bold text-slate-800">Intake rules preferences</h4>
            </div>

            <div className="space-y-4 text-xs font-semibold text-slate-700">
              
              {/* email check toggle */}
              <label className="flex items-center justify-between cursor-pointer">
                <span>EHR updates Email notifications</span>
                <input 
                  type="checkbox" 
                  checked={prefEmailNotifications} 
                  onChange={(e) => setPrefEmailNotifications(e.target.checked)}
                  className="rounded-md"
                />
              </label>

              {/* sms tracking checking */}
              <label className="flex items-center justify-between cursor-pointer">
                <span>Outbound alert loops (SMS Auto-send)</span>
                <input 
                  type="checkbox" 
                  checked={prefSmsNotifications} 
                  onChange={(e) => setPrefSmsNotifications(e.target.checked)}
                  className="rounded-md"
                />
              </label>

              {/* Triage check redirection alerts */}
              <label className="flex items-center justify-between cursor-pointer">
                <span>Show symptom triage incoming requests</span>
                <input 
                  type="checkbox" 
                  checked={prefTriageRedirectAlert} 
                  onChange={(e) => setPrefTriageRedirectAlert(e.target.checked)}
                  className="rounded-md"
                />
              </label>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
