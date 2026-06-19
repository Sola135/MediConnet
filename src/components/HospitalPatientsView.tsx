import { useState, useMemo } from 'react';
import { 
  Search, User, Phone, Mail, Award, Activity, Calendar, FileText, 
  Plus, ChevronRight, Bookmark, AlertCircle, Save, CheckCircle
} from 'lucide-react';
import { HospitalPatient, Appointment, Referral } from '../types';

interface PatientsViewProps {
  patients: HospitalPatient[];
  appointments: Appointment[];
  referrals: Referral[];
  onUpdatePatients: (updated: HospitalPatient[]) => void;
  onAddActivity: (text: string, type: 'appointment' | 'referral' | 'doctor' | 'system') => void;
}

export default function HospitalPatientsView({
  patients,
  appointments,
  referrals,
  onUpdatePatients,
  onAddActivity
}: PatientsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(patients[0]?.id || '');
  
  // Doctor/Nurse Note writer state
  const [editingNotes, setEditingNotes] = useState('');
  const [isSavedFlash, setIsSavedFlash] = useState(false);

  // Search Logic
  const filteredPatients = useMemo(() => {
    return patients.filter(p => {
      return (
        p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.phoneNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [patients, searchTerm]);

  // Selected Patient Details
  const activePatient = useMemo(() => {
    return patients.find(p => p.id === selectedPatientId) || patients[0];
  }, [patients, selectedPatientId]);

  // Sync editor note value when selected patient changes
  useMemo(() => {
    if (activePatient) {
      setEditingNotes(activePatient.medicalNotes || '');
    }
  }, [activePatient]);

  // Compute stats for selected patient
  const patientStats = useMemo(() => {
    if (!activePatient) return { appointments: [], referrals: [] };
    
    // Scan matching patient appointments
    const apts = appointments.filter(a => a.patientId === activePatient.id || a.patientName?.toLowerCase() === activePatient.fullName.toLowerCase());
    
    // Scan matching referrals
    const refs = referrals.filter(r => r.patientName?.toLowerCase() === activePatient.fullName.toLowerCase());
    
    return {
      appointments: apts,
      referrals: refs
    };
  }, [activePatient, appointments, referrals]);

  // Handler to modify/append clinical medical notes
  const handleSaveMedicalNotes = () => {
    if (!activePatient) return;

    const updated = patients.map(p => {
      if (p.id === activePatient.id) {
        return { ...p, medicalNotes: editingNotes };
      }
      return p;
    });

    onUpdatePatients(updated);
    onAddActivity(`Clinical medical notes updated for ${activePatient.fullName} (${activePatient.id}).`, 'system');
    
    setIsSavedFlash(true);
    setTimeout(() => {
      setIsSavedFlash(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Upper header summary bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800">EHR Patient Directory</h3>
          <p className="text-xs text-slate-400">Manage electronic health records, diagnostic checklists, and clinical logs</p>
        </div>
        <div className="relative max-w-sm">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input 
            type="text" 
            placeholder="Search patient, ID, email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
          />
        </div>
      </div>

      {/* Split EHR layout (List directory on left, active patient review deck on right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left pane: patients directory items */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden flex flex-col max-h-[640px]">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <span className="text-[10px] tracking-wider font-bold text-slate-550 uppercase">Clinical Registry Directory</span>
            <span className="text-[10px] font-mono text-slate-400">({filteredPatients.length} Registered)</span>
          </div>
          
          <div className="overflow-y-auto divide-y divide-slate-100">
            {filteredPatients.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No matching patients found.
              </div>
            ) : (
              filteredPatients.map((pat) => (
                <div 
                  key={pat.id}
                  onClick={() => {
                    setSelectedPatientId(pat.id);
                  }}
                  className={`p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors ${
                    pat.id === activePatient?.id ? 'bg-blue-50/30 hover:bg-blue-50/40 border-l-4 border-blue-600' : ''
                  }`}
                >
                  <div className="flex items-center space-x-3 text-xs">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center">
                      {pat.fullName.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate max-w-[120px] sm:max-w-none">{pat.fullName}</p>
                      <span className="text-[10px] text-slate-400 font-mono italic">{pat.phoneNumber}</span>
                    </div>
                  </div>
                  <ChevronRight className={`h-4 w-4 text-slate-350 transition-transform ${pat.id === activePatient?.id ? 'translate-x-0.5 text-blue-500' : ''}`} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right pane: EHR clinical dashboard for active patient */}
        {activePatient ? (
          <div className="lg:col-span-2 space-y-6">
            
            {/* Main demographic profiling card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-50 pb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-2xl flex items-center justify-center font-bold text-lg text-white">
                    {activePatient.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">{activePatient.fullName}</h3>
                    <div className="flex items-center space-x-2 mt-0.5 text-xs text-slate-450">
                      <span className="font-mono">{activePatient.id}</span>
                      <span>•</span>
                      <span>DOB: {activePatient.dob}</span>
                      <span>•</span>
                      <span>Gender: {activePatient.gender}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-100 text-right sm:self-center">
                  <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">Health Profile Fill</span>
                  <span className="text-sm font-bold text-blue-600">{activePatient.profileComplete}% Complete</span>
                </div>
              </div>

              {/* Patient Contacts Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Contact basics */}
                <div className="space-y-2 border border-slate-50 p-3.5 rounded-xl bg-[#fcfdff]">
                  <h5 className="font-bold text-slate-750 uppercase text-[10px] tracking-wider mb-1 flex items-center space-x-1.5">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span>Personal Contact Info</span>
                  </h5>
                  <div className="space-y-1.5 text-slate-650">
                    <p className="flex items-center space-x-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-slate-800 font-medium">{activePatient.email}</span>
                    </p>
                    <p className="flex items-center space-x-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-slate-800 font-semibold">{activePatient.phoneNumber}</span>
                    </p>
                  </div>
                </div>

                {/* Emergency contact */}
                <div className="space-y-2 border border-slate-50 p-3.5 rounded-xl bg-rose-50/10">
                  <h5 className="font-bold text-rose-800 uppercase text-[10px] tracking-wider mb-1 flex items-center space-x-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                    <span>Emergency contacts</span>
                  </h5>
                  <div className="space-y-1.5 text-slate-650">
                    <p className="text-slate-800 font-bold">{activePatient.emergencyContactName}</p>
                    <p className="flex items-center space-x-1.2 font-semibold">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-slate-700">{activePatient.emergencyContactPhone}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Doctors Notes Writer (Only section customizable by Staff) */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-indigo-500" />
                  <h4 className="text-sm font-bold text-slate-800">Clinical History & Active Allergies Casefile</h4>
                </div>
                {/* Save Note Indicator */}
                <span className="text-[10px] text-slate-400 italic">Personnel access only • Read/Write</span>
              </div>
              
              <div className="space-y-3">
                <textarea 
                  rows={4}
                  value={editingNotes}
                  onChange={(e) => setEditingNotes(e.target.value)}
                  placeholder="Record chronic allergies, diagnostics, blood pressures, historical medications..."
                  className="w-full text-xs p-3 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
                ></textarea>

                <div className="flex items-center justify-between">
                  <p className="text-[10px] text-slate-400 italic flex items-center space-x-1">
                    <span>* Patients cannot modify personal clinical logs after commitment.</span>
                  </p>
                  <button 
                    onClick={handleSaveMedicalNotes}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center space-x-1"
                  >
                    {isSavedFlash ? (
                      <>
                        <CheckCircle className="h-3.5 w-3.5 text-white" />
                        <span>Saved Successfully!</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" />
                        <span>Save Clinical Casefile</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Timelines segment: historical charts & list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Consultation History */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2.5">Consultation History ({patientStats.appointments.length})</span>
                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                  {patientStats.appointments.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No historical appointments found.</p>
                  ) : (
                    patientStats.appointments.map((apt) => (
                      <div key={apt.id} className="p-3 border border-slate-50/75 bg-slate-50/20 rounded-xl relative">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <strong className="text-slate-800">{apt.specialty}</strong>
                          <span className={`text-[9px] font-bold px-1.5 rounded-sm uppercase ${
                            apt.status === 'completed' ? 'text-blue-600 bg-blue-50' : 'text-emerald-600 bg-emerald-50'
                          }`}>{apt.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-650 font-medium">Physician: {apt.doctor}</p>
                        <span className="text-[10px] text-slate-400 block mt-1">{apt.date} • {apt.time}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Inbound Referrals receipts */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2.5">Clinic referrals History ({patientStats.referrals.length})</span>
                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                  {patientStats.referrals.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No clinical referrals registered.</p>
                  ) : (
                    patientStats.referrals.map((ref) => (
                      <div key={ref.id} className="p-3 border border-slate-50/75 bg-slate-50/20 rounded-xl">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <strong className="text-indigo-650 truncate max-w-[140px] block">{ref.clinicName}</strong>
                          <span className={`text-[9px] font-bold px-1.5 rounded-sm uppercase ${
                            ref.status === 'accepted' ? 'text-emerald-600 bg-emerald-50' : 'text-amber-600 bg-amber-50'
                          }`}>{ref.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-650">Indication: <strong className="text-slate-700 italic">"{ref.reason}"</strong></p>
                        <span className="text-[10px] text-slate-400 block mt-1">Submitted: {ref.referralDate}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        ) : (
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-xs p-16 text-center text-slate-400">
            Please register a patient or choose from the register directory left.
          </div>
        )}
      </div>

    </div>
  );
}
