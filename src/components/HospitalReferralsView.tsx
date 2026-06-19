import { useState, useMemo } from 'react';
import { 
  Search, Filter, Activity, Check, X, Eye, FileText, Printer, Mail, 
  MapPin, User, ChevronRight, HelpCircle, ArrowUpRight, CheckCircle, Clock 
} from 'lucide-react';
import { Referral, Doctor, Department } from '../types';

interface ReferralsViewProps {
  referrals: Referral[];
  doctors: Doctor[];
  departments: Department[];
  onUpdateReferrals: (updated: Referral[]) => void;
  onAddActivity: (text: string, type: 'appointment' | 'referral' | 'doctor' | 'system') => void;
  onTriggerBookAppointment: (referral: Referral) => void;
}

export default function HospitalReferralsView({
  referrals,
  doctors,
  departments,
  onUpdateReferrals,
  onAddActivity,
  onTriggerBookAppointment
}: ReferralsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all');
  
  // Selected Referral modal
  const [activeReferral, setActiveReferral] = useState<Referral | null>(null);

  // Form parameters inside modal
  const [assignDeptVal, setAssignDeptVal] = useState('');
  const [assignDocVal, setAssignDocVal] = useState('');
  const [moreInfoComment, setMoreInfoComment] = useState('');

  // Print Mode state
  const [isPrintMode, setIsPrintMode] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter Logic
  const filteredReferrals = useMemo(() => {
    return referrals.filter(ref => {
      const matchesSearch = 
        (ref.patientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ref.clinicName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ref.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ref.reason || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || ref.status === statusFilter;
      const matchesUrgency = urgencyFilter === 'all' || ref.urgency === urgencyFilter;

      return matchesSearch && matchesStatus && matchesUrgency;
    });
  }, [referrals, searchTerm, statusFilter, urgencyFilter]);

  const totalPages = Math.ceil(filteredReferrals.length / itemsPerPage);
  const paginatedReferrals = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredReferrals.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredReferrals, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Referral State Handlers
  const handleAcceptReferral = (referralId: string) => {
    let bookedRef: Referral | null = null;
    const updated = referrals.map(ref => {
      if (ref.id === referralId) {
        bookedRef = {
          ...ref,
          status: 'accepted' as const,
          assignedDeptId: assignDeptVal || ref.assignedDeptId,
          assignedDoctorId: assignDocVal || ref.assignedDoctorId,
          history: [
            ...(ref.history || []),
            { 
              date: '2026-06-19', 
              status: 'accepted', 
              actor: 'Hospital Staff', 
              comment: `Referral accepted & bound to ${assignDeptVal || 'General Medicine'} and specialist ${assignDocVal || 'Unassigned'}.` 
            }
          ]
        };
        onAddActivity(`Referral ${ref.id} for ${ref.patientName} was accepted.`, 'referral');
        return bookedRef;
      }
      return ref;
    });

    onUpdateReferrals(updated);
    if (activeReferral?.id === referralId) {
      setActiveReferral(bookedRef);
    }

    alert('Referral accepted successfully!');
    
    // Automatically trigger booking modal conversion if helpful
    if (bookedRef) {
      onTriggerBookAppointment(bookedRef);
    }
  };

  const handleRejectReferral = (referralId: string) => {
    const updated = referrals.map(ref => {
      if (ref.id === referralId) {
        onAddActivity(`Referral ${ref.id} for ${ref.patientName} was rejected.`, 'referral');
        return {
          ...ref,
          status: 'rejected' as const,
          history: [
            ...(ref.history || []),
            { date: '2026-06-19', status: 'rejected', actor: 'Hospital Staff', comment: 'Referral clinical guidelines criteria unfulfilled.' }
          ]
        };
      }
      return ref;
    });
    onUpdateReferrals(updated);
    if (activeReferral?.id === referralId) {
      setActiveReferral(prev => prev ? { 
        ...prev, 
        status: 'rejected' as const, 
        history: [...(prev.history || []), { date: '2026-06-19', status: 'rejected', actor: 'Hospital Staff', comment: 'Rejected specifications.' }]
      } : null);
    }
  };

  const handleRequestMoreInfo = (referralId: string) => {
    if (!moreInfoComment.trim()) {
      alert('Please clarify the exact document types or laboratory panels requested.');
      return;
    }

    const updated = referrals.map(ref => {
      if (ref.id === referralId) {
        onAddActivity(`Information requested for Referral ${ref.id} (${ref.patientName}).`, 'system');
        return {
          ...ref,
          status: 'info_requested' as const,
          history: [
            ...(ref.history || []),
            { date: '2026-06-19', status: 'info_requested', actor: 'Hospital Staff', comment: `Information Request: ${moreInfoComment}` }
          ]
        };
      }
      return ref;
    });

    onUpdateReferrals(updated);
    if (activeReferral?.id === referralId) {
      setActiveReferral(prev => prev ? {
        ...prev,
        status: 'info_requested' as const,
        history: [...(prev.history || []), { date: '2026-06-19', status: 'info_requested', actor: 'Hospital Staff', comment: `Information Request: ${moreInfoComment}` }]
      } : null);
    }

    setMoreInfoComment('');
    alert('Information request successfully submitted and clinic notified.');
  };

  const handlePrintMock = () => {
    setIsPrintMode(true);
    setTimeout(() => {
      window.print();
      setIsPrintMode(false);
    }, 400);
  };

  return (
    <div className="space-y-6">
      {/* Header and Filter Hub */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Inbound Referral Pipeline</h3>
            <p className="text-xs text-slate-400">Review, triage, and route secondary specialist clinic referrals</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
              {referrals.filter(r => r.status === 'pending').length} PENDING INTAKES
            </span>
          </div>
        </div>

        {/* Filters Structure */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Text Search */}
          <div className="relative md:col-span-2">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-450">
              <Search className="h-4 w-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search referrals by ID, patient, clinic, reason..." 
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
            />
          </div>

          {/* Status Select */}
          <div>
            <select 
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-700 bg-white"
            >
              <option value="all">Workflows: All</option>
              <option value="pending">Pending Review</option>
              <option value="accepted">Accepted / Approved</option>
              <option value="rejected">Unaccepted</option>
              <option value="info_requested">Requesting Details</option>
            </select>
          </div>

          {/* Urgency Select */}
          <div>
            <select 
              value={urgencyFilter}
              onChange={(e) => { setUrgencyFilter(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-700 bg-white"
            >
              <option value="all">Clinical Urgencies: All</option>
              <option value="high">High priority</option>
              <option value="moderate">Moderate priority</option>
              <option value="low">Standard elective</option>
            </select>
          </div>
        </div>
      </div>

      {/* Referrals Directory Cards & List */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-[#f8fbfd] border-b border-slate-100 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">REF ID</th>
                <th className="px-6 py-4">Patient Name & Demographics</th>
                <th className="px-6 py-4">Originating Practitioner/Clinic</th>
                <th className="px-6 py-4">Submission Date</th>
                <th className="px-6 py-4">Intake Urgency</th>
                <th className="px-6 py-4">pipeline Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedReferrals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-405 font-medium">
                    No matching clinical referrals registered in the pipeline.
                  </td>
                </tr>
              ) : (
                paginatedReferrals.map((ref) => (
                  <tr key={ref.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-500">{ref.id}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-slate-900">{ref.patientName}</p>
                        <span className="text-[10px] text-slate-400 block font-mono">Age {ref.age} • {ref.gender}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-slate-800">{ref.clinicName}</p>
                        <span className="text-slate-400 block text-[10px]">{ref.phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{ref.referralDate}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        ref.urgency === 'high' 
                          ? 'bg-rose-50 border-rose-200 text-rose-600 animate-pulse' 
                          : ref.urgency === 'moderate' 
                          ? 'bg-amber-50 border-amber-200 text-amber-600' 
                          : 'bg-blue-50 border-blue-200 text-blue-600'
                      }`}>
                        {ref.urgency.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        ref.status === 'accepted' 
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                          : ref.status === 'pending'
                          ? 'bg-amber-50 border-amber-200 text-amber-600'
                          : ref.status === 'info_requested'
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                          : 'bg-rose-50 border-rose-200 text-rose-600'
                      }`}>
                        {ref.status === 'info_requested' ? 'INFO REQUESTED' : ref.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => {
                          setActiveReferral(ref);
                          setAssignDeptVal(ref.assignedDeptId || '');
                          setAssignDocVal(ref.assignedDoctorId || '');
                        }}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl transition-all inline-flex items-center space-x-0.5"
                      >
                        <span>Audit Intake</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination segment */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Showing Page {currentPage} of {totalPages} ({filteredReferrals.length} referrals)</span>
            <div className="flex items-center space-x-1">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200/80 text-slate-600 rounded-lg disabled:opacity-50 transition-all"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => handlePageChange(p)}
                  className={`px-2.5 py-1 rounded-lg ${p === currentPage ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {p}
                </button>
              ))}
              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200/80 text-slate-600 rounded-lg disabled:opacity-50 transition-all"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Referrals Detailed Interactive Auditor & Printer Modal */}
      {activeReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 overflow-y-auto">
          {/* Main Printable Card wrapper */}
          <div className={`bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] ${isPrintMode ? 'p-10 border-0 shadow-none' : ''}`}>
            
            {/* Header */}
            <div className={`bg-[#f8fafd] px-6 py-4 border-b border-slate-100 flex items-center justify-between no-print`}>
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400">Specialist Clinical Referral Auditor</span>
                <h4 className="text-base font-bold text-slate-800 flex items-center space-x-2">
                  <span>{activeReferral.id}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-600">{activeReferral.patientName}</span>
                </h4>
              </div>
              <button 
                onClick={() => { setActiveReferral(null); setIsPrintMode(false); }} 
                className="p-1 px-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Print Area Content */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
              
              {/* Printable Letterhead Header (for when we print) */}
              <div className="hidden print:block border-b-2 border-slate-800 pb-4 text-center">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">MediConnect Interoperable Referral Routing</h2>
                <h3 className="text-xs font-semibold text-slate-500">Clinical Consultation Slip • Hospital Staff Copy</h3>
                <p className="text-[10px] text-slate-400 mt-1">Generated: {new Date().toLocaleDateString()}</p>
              </div>

              {/* Patient and Clinic Details Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Patient dem info */}
                <div className="border border-slate-100 rounded-xl p-4 space-y-2 bg-slate-50/50">
                  <h5 className="font-bold text-slate-800 text-[10px] uppercase tracking-wider flex items-center space-x-1">
                    <User className="h-4 w-4 text-slate-550" />
                    <span>Patient Demographics</span>
                  </h5>
                  <div className="space-y-1 text-slate-600">
                    <p className="text-slate-900 font-semibold text-base">{activeReferral.patientName}</p>
                    <p>Age: <strong className="text-slate-800">{activeReferral.age}</strong> • Gender: <strong className="text-slate-800">{activeReferral.gender}</strong></p>
                    <p>Phone: <strong className="text-slate-800">{activeReferral.phone}</strong></p>
                    <p>Email: <strong className="text-slate-800">{activeReferral.email}</strong></p>
                  </div>
                </div>

                {/* Sender Clinic details */}
                <div className="border border-slate-100 rounded-xl p-4 space-y-2 bg-slate-50/50">
                  <h5 className="font-bold text-slate-800 text-[10px] uppercase tracking-wider flex items-center space-x-1">
                    <MapPin className="h-4 w-4 text-slate-550" />
                    <span>Originating Medical Facility</span>
                  </h5>
                  <div className="space-y-1 text-slate-600">
                    <p className="text-slate-900 font-bold text-sm tracking-tight">{activeReferral.clinicName}</p>
                    <p>Liaison Officer: <strong className="text-slate-800">Clinic Coordinator</strong></p>
                    <p>Referral Date: <strong className="text-slate-800">{activeReferral.referralDate}</strong></p>
                    <p className="text-blue-600 font-medium text-[11px] flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      <span>{activeReferral.email}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Intake Symptoms & Reason */}
              <div className="border border-slate-100 p-4 rounded-xl space-y-2 bg-amber-50/15">
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest block">Chief Complaint & Clinical Symptoms</span>
                <p className="text-slate-800 font-medium italic text-xs leading-relaxed">"{activeReferral.symptoms}"</p>

                <div className="border-t border-slate-100 pt-3 mt-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Physiological Indication & Diagnostics Reason</span>
                  <p className="text-slate-700 font-serif leading-relaxed">{activeReferral.reason}</p>
                </div>
              </div>

              {/* Secondary History and practitioner guidelines */}
              <div className="border border-slate-100 p-4 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Physician Clinical Diagnostics Notes</span>
                <p className="text-slate-600 leading-relaxed italic">"{activeReferral.medicalNotes || 'No restrictive chronic history logged.'}"</p>
              </div>

              {/* Routing & Assignment Actions (no-print) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 no-print">
                {/* Department */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Target Care Wing</label>
                  <select 
                    value={assignDeptVal}
                    onChange={(e) => {
                      setAssignDeptVal(e.target.value);
                      // Reset doctor val if change dept
                      setAssignDocVal('');
                    }}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-slate-700"
                  >
                    <option value="">Choose department...</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                {/* Doctor */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Assigned Specialist</label>
                  <select 
                    value={assignDocVal}
                    onChange={(e) => setAssignDocVal(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-slate-700"
                  >
                    <option value="">Unassigned</option>
                    {doctors
                      .filter(doc => !assignDeptVal || doc.departmentId === assignDeptVal)
                      .map(doc => (
                        <option key={doc.id} value={doc.name}>{doc.name} ({doc.specialization})</option>
                      ))
                    }
                  </select>
                </div>
              </div>

              {/* Investigative Action Request for Clinical Coordinator */}
              <div className="bg-blue-50/25 p-4 border border-blue-100 rounded-xl no-print">
                <label className="block text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                  <HelpCircle className="h-4 w-4" />
                  <span>Request Clinical Investigation / Additional Materials</span>
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Request blood panels, MRI scan uploads, previous medication records..."
                    value={moreInfoComment}
                    onChange={(e) => setMoreInfoComment(e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-xs placeholder:text-slate-400"
                  />
                  <button 
                    onClick={() => handleRequestMoreInfo(activeReferral.id)}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex-shrink-0 transition-all"
                  >
                    Submit Request
                  </button>
                </div>
              </div>

              {/* Chronological Referral Routing History Chain */}
              <div className="space-y-2 mt-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Intake Pipeline History Logs</span>
                <div className="space-y-2.5">
                  {(activeReferral.history || []).map((h, i) => (
                    <div key={i} className="flex space-x-3 text-[11px] leading-relaxed relative pb-1">
                      <div className="flex-shrink-0 mt-0.5">
                        <Clock className="h-3.5 w-3.5 text-slate-450" />
                      </div>
                      <div className="flex-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100/55">
                        <div className="flex items-center justify-between mb-0.5">
                          <strong className="text-slate-700">{h.actor} ({h.status.toUpperCase()})</strong>
                          <span className="text-[10px] text-slate-400">{h.date}</span>
                        </div>
                        <p className="text-slate-600 italic">"{h.comment || 'Intake transition processed'}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Actions Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between no-print">
              {/* Print slip triggers */}
              <div>
                <button 
                  onClick={handlePrintMock}
                  className="px-3 py-2 border border-slate-200 text-slate-600 hover:bg-white rounded-xl font-bold flex items-center space-x-1.5 transition-all text-xs"
                >
                  <Printer className="h-4 w-4 text-slate-400" />
                  <span>Print Slip</span>
                </button>
              </div>

              {/* Core triage action workflow */}
              <div className="flex items-center space-x-1.5">
                {activeReferral.status !== 'accepted' && (
                  <button 
                    onClick={() => handleAcceptReferral(activeReferral.id)}
                    disabled={activeReferral.status === 'rejected'}
                    className="px-4 py-2 bg-emerald-650 hover:bg-emerald-700 text-white rounded-xl font-bold hover:shadow-md transition-all flex items-center space-x-1 text-xs disabled:opacity-40"
                  >
                    <Check className="h-4 w-4" />
                    <span>Accept & Route</span>
                  </button>
                )}
                {activeReferral.status !== 'rejected' && (
                  <button 
                    onClick={() => handleRejectReferral(activeReferral.id)}
                    className="px-4 py-2 border border-rose-200 hover:border-rose-405 text-rose-600 hover:bg-rose-50/50 rounded-xl font-semibold transition-all text-xs"
                  >
                    Decline Referral
                  </button>
                )}
                <button 
                  onClick={() => setActiveReferral(null)}
                  className="px-3 py-2 bg-slate-200 hover:bg-slate-350 text-slate-700 rounded-xl font-semibold transition-all text-xs"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
