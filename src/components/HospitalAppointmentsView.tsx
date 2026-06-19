import { useState, useMemo, FormEvent } from 'react';
import { 
  Search, Filter, Calendar, Check, X, Clock, User, AlertTriangle, 
  ChevronRight, ArrowRight, BookOpen, AlertCircle, RefreshCw, FileText
} from 'lucide-react';
import { Appointment, Doctor, Department, HospitalPatient } from '../types';

interface AppointmentsViewProps {
  appointments: Appointment[];
  doctors: Doctor[];
  departments: Department[];
  patients: HospitalPatient[];
  onUpdateAppointments: (updated: Appointment[]) => void;
  onAddActivity: (text: string, type: 'appointment' | 'referral' | 'doctor' | 'system') => void;
}

export default function HospitalAppointmentsView({
  appointments,
  doctors,
  departments,
  patients,
  onUpdateAppointments,
  onAddActivity
}: AppointmentsViewProps) {
  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('');

  // Selected Appointment for Modal / Detailed View
  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null);

  // States for Editing/Interaction triggers inside Modal
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [assignDoctorVal, setAssignDoctorVal] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');

  // Pagination Table States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter & Search Logic
  const filteredAppointments = useMemo(() => {
    return appointments.filter(apt => {
      const matchesSearch = 
        (apt.patientName || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (apt.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (apt.symptoms || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = selectedStatus === 'all' || apt.status === selectedStatus;
      
      const matchesDept = selectedDept === 'all' || apt.specialty.toLowerCase() === selectedDept.toLowerCase();
      
      const matchesDoc = selectedDoctor === 'all' || apt.doctor === selectedDoctor;
      
      const matchesDate = !selectedDate || apt.date === selectedDate;

      return matchesSearch && matchesStatus && matchesDept && matchesDoc && matchesDate;
    });
  }, [appointments, searchTerm, selectedStatus, selectedDept, selectedDoctor, selectedDate]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredAppointments.length / itemsPerPage);
  const paginatedAppointments = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAppointments.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAppointments, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedDept('all');
    setSelectedDoctor('all');
    setSelectedDate('');
    setCurrentPage(1);
  };

  // Status Handlers
  const handleApprove = (appointmentId: string) => {
    const updated = appointments.map(apt => {
      if (apt.id === appointmentId) {
        onAddActivity(`Appointment ${apt.id} for ${apt.patientName} was approved.`, 'appointment');
        return { ...apt, status: 'approved' as const };
      }
      return apt;
    });
    onUpdateAppointments(updated);
    
    // update active view modal state
    if (activeAppointment?.id === appointmentId) {
      setActiveAppointment(prev => prev ? { ...prev, status: 'approved' as const } : null);
    }
  };

  const handleCancelReject = (appointmentId: string) => {
    const updated = appointments.map(apt => {
      if (apt.id === appointmentId) {
        onAddActivity(`Appointment ${apt.id} for ${apt.patientName} was cancelled.`, 'appointment');
        return { ...apt, status: 'cancelled' as const };
      }
      return apt;
    });
    onUpdateAppointments(updated);

    if (activeAppointment?.id === appointmentId) {
      setActiveAppointment(prev => prev ? { ...prev, status: 'cancelled' as const } : null);
    }
  };

  const handleSaveReschedule = (e: FormEvent) => {
    e.preventDefault();
    if (!activeAppointment || !rescheduleDate || !rescheduleTime) return;

    const formattedTime = `${rescheduleTime}`; // Can style nicer

    const updated = appointments.map(apt => {
      if (apt.id === activeAppointment.id) {
        onAddActivity(`Appointment ${apt.id} rescheduled to ${rescheduleDate} at ${formattedTime}.`, 'appointment');
        return { 
          ...apt, 
          date: rescheduleDate, 
          time: formattedTime,
          status: 'rescheduled' as const 
        };
      }
      return apt;
    });

    onUpdateAppointments(updated);
    setActiveAppointment(prev => prev ? { 
      ...prev, 
      date: rescheduleDate, 
      time: formattedTime,
      status: 'rescheduled' as const 
    } : null);
    
    setIsRescheduling(false);
  };

  const handleSaveDoctorAndNotes = () => {
    if (!activeAppointment) return;

    const updated = appointments.map(apt => {
      if (apt.id === activeAppointment.id) {
        const changes: Partial<Appointment> = {};
        if (assignDoctorVal) {
          changes.doctor = assignDoctorVal;
          // Dynamically map specialty to match doctor specializations if needed
          const docSpecialty = doctors.find(d => d.name === assignDoctorVal)?.specialization || apt.specialty;
          changes.specialty = docSpecialty;
          onAddActivity(`Assigned doctor ${assignDoctorVal} to Appointment ${apt.id}.`, 'doctor');
        }
        if (clinicalNotes) {
          changes.notes = clinicalNotes;
        }
        return { ...apt, ...changes };
      }
      return apt;
    });

    onUpdateAppointments(updated);
    setActiveAppointment(prev => {
      if (!prev) return null;
      const changes: Partial<Appointment> = {};
      if (assignDoctorVal) {
        changes.doctor = assignDoctorVal;
        const s = doctors.find(d => d.name === assignDoctorVal)?.specialization;
        if (s) changes.specialty = s;
      }
      if (clinicalNotes) changes.notes = clinicalNotes;
      return { ...prev, ...changes };
    });

    setClinicalNotes('');
    alert('Changes saved successfully!');
  };

  // Retrieve patient additional demographics if matches patient ID
  const activePatientDemographics = useMemo(() => {
    if (!activeAppointment) return null;
    return patients.find(p => p.id === activeAppointment.patientId) || {
      fullName: activeAppointment.patientName || 'Anonymous',
      email: 'No primary email info',
      phoneNumber: '+1 (555) 000-0000',
      gender: 'Unspecified',
      dob: '1990-01-01',
      emergencyContactName: 'N/A',
      emergencyContactPhone: 'N/A'
    };
  }, [activeAppointment, patients]);

  return (
    <div className="space-y-6">
      {/* Search and Filters Hub */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Appointment Management</h3>
            <p className="text-xs text-slate-400">View, schedule, and approve clinical consultations</p>
          </div>
          <button 
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 self-start text-xs font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 transition-all"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Clear Filters
          </button>
        </div>

        {/* Inputs Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Main Search Input */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search patient name, symptoms..." 
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select 
              value={selectedStatus}
              onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-700 bg-white focus:outline-hidden focus:border-blue-500"
            >
              <option value="all">Statuses: All</option>
              <option value="pending">Pending Request</option>
              <option value="approved">Approved / Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="rescheduled">Rescheduled</option>
            </select>
          </div>

          {/* Department Filter */}
          <div className="relative">
            <select 
              value={selectedDept}
              onChange={(e) => { setSelectedDept(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-700 bg-white focus:outline-hidden focus:border-blue-500"
            >
              <option value="all">Departments: All</option>
              {departments.map(d => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>

          {/* Doctor Filter */}
          <div className="relative">
            <select 
              value={selectedDoctor}
              onChange={(e) => { setSelectedDoctor(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-700 bg-white focus:outline-hidden focus:border-blue-500"
            >
              <option value="all">Specialist: All</option>
              {doctors.map(doc => (
                <option key={doc.id} value={doc.name}>{doc.name}</option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div className="relative">
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => { setSelectedDate(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-hidden focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Structured Table Directory */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-[#f8fbfd] border-b border-slate-100 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">APT ID</th>
                <th className="px-6 py-4">Patient Name</th>
                <th className="px-6 py-4">Appointment Date/Time</th>
                <th className="px-6 py-4">Department & Doctor</th>
                <th className="px-6 py-4">Clinical Triage Priority</th>
                <th className="px-6 py-4">Workflow Status</th>
                <th className="px-6 py-4 text-right">Interactive Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedAppointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-medium">
                    No matching appointments found. Expand filter choices.
                  </td>
                </tr>
              ) : (
                paginatedAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-500">{apt.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div>
                        <p className="font-semibold">{apt.patientName || 'Anonymous'}</p>
                        <span className="text-[10px] text-slate-400 font-mono italic">{apt.referralSource || 'Patient Self-Registered'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-slate-800">{apt.date}</p>
                        <span className="text-slate-400 block text-[11px] font-mono">{apt.time}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-slate-800">{apt.specialty}</p>
                        <span className="text-slate-400 block text-[11px]">{apt.doctor}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        apt.urgency === 'high' 
                          ? 'bg-rose-50 border-rose-200 text-rose-600' 
                          : apt.urgency === 'moderate' 
                          ? 'bg-amber-50 border-amber-200 text-amber-600' 
                          : 'bg-blue-50 border-blue-200 text-blue-600'
                      }`}>
                        {apt.urgency?.toUpperCase() || 'LOW'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        apt.status === 'completed' 
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                          : apt.status === 'approved' || apt.status === 'upcoming'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                          : apt.status === 'pending'
                          ? 'bg-amber-50 border-amber-200 text-amber-600'
                          : apt.status === 'rescheduled'
                          ? 'bg-purple-50 border-purple-200 text-purple-600'
                          : 'bg-rose-50 border-rose-200 text-rose-600'
                      }`}>
                        {apt.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {apt.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleApprove(apt.id)}
                              title="Approve" 
                              className="p-1 px-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-colors"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => handleCancelReject(apt.id)}
                              title="Cancel" 
                              className="p-1 px-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        <button 
                          onClick={() => {
                            setActiveAppointment(apt);
                            setAssignDoctorVal(apt.doctor);
                            setClinicalNotes(apt.notes || '');
                          }}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg hover:bg-blue-100/70 transition-all flex items-center space-x-0.5"
                        >
                          <span>Manage</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Showing Page {currentPage} of {totalPages} ({filteredAppointments.length} matching)</span>
            <div className="flex items-center space-x-1">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-1 bg-slate-100 hover:bg-slate-200/80 text-slate-600 rounded-lg disabled:opacity-50 transition-all`}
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
                className={`px-3 py-1 bg-slate-100 hover:bg-slate-200/80 text-slate-600 rounded-lg disabled:opacity-50 transition-all`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Appointment Detail & Interaction modal */}
      {activeAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-[#f8fafd] px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400">Appointment Detail Console</span>
                <h4 className="text-base font-bold text-slate-800 flex items-center space-x-2">
                  <span>{activeAppointment.id}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-600">{activeAppointment.patientName}</span>
                </h4>
              </div>
              <button 
                onClick={() => {
                  setActiveAppointment(null);
                  setIsRescheduling(false);
                }} 
                className="p-1 px-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Details Scrollable Segment */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
              {/* Stat & Quick Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-slate-600">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Workflow State</span>
                  <span className="font-bold text-slate-800">{activeAppointment.status.toUpperCase()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Date / Slot</span>
                  <span className="font-semibold text-slate-800 block truncate">{activeAppointment.date}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Triage Urgency</span>
                  <span className={`font-bold inline-block px-1.5 py-0.2 rounded-md ${
                    activeAppointment.urgency === 'high' ? 'text-rose-600 bg-rose-50' : 'text-amber-600 bg-amber-50'
                  }`}>{activeAppointment.urgency?.toUpperCase() || 'LOW'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Clinic Intake</span>
                  <span className="font-medium text-slate-700 block truncate">{activeAppointment.referralSource || 'Self-Triage'}</span>
                </div>
              </div>

              {/* Patient Profile Demographics */}
              <div>
                <h5 className="font-bold text-slate-800 uppercase text-[10px] tracking-wider mb-2 flex items-center space-x-1.5">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  <span>Verified Patient Demographics</span>
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border border-slate-100 p-3 rounded-xl">
                  <div>
                    <span className="text-slate-450 block text-[10px]">DOB / Gender</span>
                    <p className="font-medium text-slate-700">{activePatientDemographics?.dob} • {activePatientDemographics?.gender}</p>
                  </div>
                  <div>
                    <span className="text-slate-450 block text-[10px]">Phone Number</span>
                    <p className="font-medium text-slate-700">{activePatientDemographics?.phoneNumber}</p>
                  </div>
                  <div>
                    <span className="text-slate-450 block text-[10px]">Emergency Contact</span>
                    <p className="font-medium text-slate-700 truncate">{activePatientDemographics?.emergencyContactName} ({activePatientDemographics?.emergencyContactPhone})</p>
                  </div>
                </div>
              </div>

              {/* Symptoms Outline & Urgency */}
              <div className="bg-amber-50/40 p-4 border border-amber-100 rounded-xl">
                <h5 className="font-bold text-amber-800 uppercase text-[10px] tracking-wider flex items-center space-x-1.5 mb-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                  <span>Symptom Log & Suggested Urgency Range</span>
                </h5>
                <p className="text-slate-700 italic">"{activeAppointment.symptoms || 'No chronic symptoms recorded. Diagnostic follow-up consult.'}"</p>
                <div className="mt-2.5 flex items-center justify-between text-[11px] border-t border-amber-100/55 pt-2">
                  <div className="text-slate-500">
                    Symptom-weighted Triage assessment suggests: <strong className="text-slate-700">{activeAppointment.urgency?.toUpperCase() || 'LOW'} URGENCY</strong>
                  </div>
                  <span className="font-semibold text-amber-700 bg-amber-100/50 px-2 py-0.5 rounded-lg text-[10px]">Recommended: {activeAppointment.specialty}</span>
                </div>
              </div>

              {/* Action Modifiers (Reschedule & Assign Doctor) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                {/* Doctor Reassignment / Specialty Selection */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Assign Medical Specialist</label>
                  <select 
                    value={assignDoctorVal}
                    onChange={(e) => setAssignDoctorVal(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-slate-700"
                  >
                    <option value="">Unassigned</option>
                    {doctors.map(doc => (
                      <option key={doc.id} value={doc.name}>{doc.name} ({doc.specialization})</option>
                    ))}
                  </select>
                </div>

                {/* Reschedule Button panel */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Schedule Adjustments</label>
                  {!isRescheduling ? (
                    <button 
                      onClick={() => {
                        setIsRescheduling(true);
                        setRescheduleDate(activeAppointment.date);
                      }}
                      className="w-full text-left px-3 py-1.5 border border-slate-200 hover:border-blue-400 rounded-xl bg-slate-50 hover:bg-white text-slate-600 transition-all flex items-center justify-between"
                    >
                      <span className="font-semibold text-slate-700">Reschedule Consultation</span>
                      <Calendar className="h-4 w-4 text-slate-400" />
                    </button>
                  ) : (
                    <form onSubmit={handleSaveReschedule} className="space-y-2 border border-blue-100 p-2.5 rounded-xl bg-blue-50/30">
                      <div className="grid grid-cols-2 gap-1.5">
                        <input 
                          type="date" 
                          required
                          value={rescheduleDate}
                          onChange={(e) => setRescheduleDate(e.target.value)}
                          className="px-2 py-1 border border-slate-200 rounded-md bg-white text-[11px]"
                        />
                        <input 
                          type="text" 
                          placeholder="e.g. 10:30 AM" 
                          required
                          value={rescheduleTime}
                          onChange={(e) => setRescheduleTime(e.target.value)}
                          className="px-2 py-1 border border-slate-200 rounded-md bg-white text-[11px]"
                        />
                      </div>
                      <div className="flex gap-1.5 justify-end">
                        <button 
                          type="button" 
                          onClick={() => setIsRescheduling(false)}
                          className="px-2 py-0.5 bg-slate-200 text-slate-600 rounded-md"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="px-2.5 py-0.5 bg-blue-600 text-white rounded-md font-semibold"
                        >
                          Update
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Administrative/Clinical Consultation Notes */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center space-x-1">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Clinical Administrative Consultation Notes</span>
                </label>
                <textarea 
                  rows={3}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  placeholder="Record patient interaction log, pre-tests, medication recommendations or scheduling guidelines..."
                  className="w-full p-3 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
                ></textarea>
                {activeAppointment.notes && (
                  <div className="mt-1.5 bg-slate-100/60 p-2.5 rounded-lg text-slate-600 border border-slate-100">
                    <span className="font-semibold block text-[10px] text-slate-400 uppercase">Saved Notes History:</span>
                    <p className="italic">"{activeAppointment.notes}"</p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              {/* Approve/Reject triggers */}
              <div className="flex items-center space-x-1.5">
                {activeAppointment.status !== 'approved' && activeAppointment.status !== 'completed' && (
                  <button 
                    onClick={() => handleApprove(activeAppointment.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-750 text-white rounded-xl font-bold hover:shadow-md transition-all flex items-center space-x-1"
                  >
                    <Check className="h-4 w-4" />
                    <span>Approve Slot</span>
                  </button>
                )}
                {activeAppointment.status !== 'cancelled' && (
                  <button 
                    onClick={() => handleCancelReject(activeAppointment.id)}
                    className="px-4 py-2 border border-rose-200 hover:border-rose-455 text-rose-600 hover:bg-rose-50/50 rounded-xl font-semibold transition-all"
                  >
                    Cancel Appointment
                  </button>
                )}
              </div>

              {/* Save modifications */}
              <div className="flex items-center space-x-1.5">
                <button 
                  onClick={handleSaveDoctorAndNotes}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-semibold hover:shadow-md transition-all"
                >
                  Save Diagnostics
                </button>
                <button 
                  onClick={() => {
                    setActiveAppointment(null);
                    setIsRescheduling(false);
                  }}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-semibold transition-all"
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
