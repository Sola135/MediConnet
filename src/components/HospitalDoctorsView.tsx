import { useState, useMemo, FormEvent } from 'react';
import { 
  Users, UserPlus, Search, Edit2, ShieldAlert, Phone, Mail, 
  MapPin, CheckCircle, XCircle, Plus, Sparkles, FolderHeart
} from 'lucide-react';
import { Doctor, Department } from '../types';

interface DoctorsViewProps {
  doctors: Doctor[];
  departments: Department[];
  onUpdateDoctors: (updated: Doctor[]) => void;
  onAddActivity: (text: string, type: 'appointment' | 'referral' | 'doctor' | 'system') => void;
}

export default function HospitalDoctorsView({
  doctors,
  departments,
  onUpdateDoctors,
  onAddActivity
}: DoctorsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('all');

  // Modal open triggers
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);

  // Form Fields State
  const [docName, setDocName] = useState('');
  const [docSpecialization, setDocSpecialization] = useState('');
  const [docDeptId, setDocDeptId] = useState('');
  const [docEmail, setDocEmail] = useState('');
  const [docPhone, setDocPhone] = useState('');
  const [docAvailability, setDocAvailability] = useState('');

  // Search/Filters matching
  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc => {
      const matchesSearch = 
        doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDept = selectedDeptFilter === 'all' || doc.departmentId === selectedDeptFilter;

      return matchesSearch && matchesDept;
    });
  }, [doctors, searchTerm, selectedDeptFilter]);

  // Handler to toggle doctor state (active <-> inactive)
  const handleToggleDeactivate = (doctorId: string) => {
    const updated = doctors.map(doc => {
      if (doc.id === doctorId) {
        const nextStatus: 'active' | 'inactive' = doc.status === 'active' ? 'inactive' : 'active';
        onAddActivity(`Doctor ${doc.name} status flag was updated to ${nextStatus}.`, 'doctor');
        return { ...doc, status: nextStatus };
      }
      return doc;
    });
    onUpdateDoctors(updated);
  };

  const handleOpenCreate = () => {
    setEditingDoctor(null);
    setDocName('');
    setDocSpecialization('');
    setDocDeptId(departments[0]?.id || '');
    setDocEmail('');
    setDocPhone('');
    setDocAvailability('Mon, Wed, Fri');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (doc: Doctor) => {
    setEditingDoctor(doc);
    setDocName(doc.name);
    setDocSpecialization(doc.specialization);
    setDocDeptId(doc.departmentId);
    setDocEmail(doc.email);
    setDocPhone(doc.phone);
    setDocAvailability(doc.availability);
    setIsFormOpen(true);
  };

  const handleSaveFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!docName || !docSpecialization || !docEmail) {
      alert('Please complete the physician identification parameters.');
      return;
    }

    if (editingDoctor) {
      // Edit mode
      const updated = doctors.map(doc => {
        if (doc.id === editingDoctor.id) {
          onAddActivity(`Specialist credentials updated for ${docName}.`, 'doctor');
          return {
            ...doc,
            name: docName,
            specialization: docSpecialization,
            departmentId: docDeptId,
            email: docEmail,
            phone: docPhone,
            availability: docAvailability
          };
        }
        return doc;
      });
      onUpdateDoctors(updated);
    } else {
      // Create mode
      const newDoc: Doctor = {
        id: `doc_${Date.now().toString().slice(-6)}`,
        name: docName,
        specialization: docSpecialization,
        departmentId: docDeptId,
        email: docEmail,
        phone: docPhone,
        availability: docAvailability,
        status: 'active'
      };
      onUpdateDoctors([...doctors, newDoc]);
      onAddActivity(`Secured staffing credentials for new Specialist: ${docName}.`, 'doctor');
    }

    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Search Header Controls */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Specialist Registry Directory</h3>
          <p className="text-xs text-slate-400">Add, configure, and review credentials for clinical specialist staff</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Dept filters dropdown */}
          <select 
            value={selectedDeptFilter}
            onChange={(e) => setSelectedDeptFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-white text-slate-705"
          >
            <option value="all">Departments: All</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          {/* Search bar */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-403">
              <Search className="h-4 w-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search physician, credentials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
            />
          </div>

          <button 
            onClick={handleOpenCreate}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 font-bold text-xs text-white rounded-xl shadow-xs hover:shadow-md transition-all flex items-center space-x-1"
          >
            <UserPlus className="h-4 w-4" />
            <span>Enroll specialist</span>
          </button>
        </div>
      </div>

      {/* Grid displays of doctors */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredDoctors.length === 0 ? (
          <div className="col-span-full bg-white p-16 text-center rounded-2xl text-slate-400 border border-slate-100 font-medium text-xs">
            No physicians registries match search term queries.
          </div>
        ) : (
          filteredDoctors.map(doc => {
            const deptName = departments.find(d => d.id === doc.departmentId)?.name || 'General Wing';
            
            return (
              <div 
                key={doc.id}
                className={`bg-white border rounded-2xl shadow-xs p-5 hover:shadow-md transition-all flex flex-col justify-between ${
                  doc.status === 'inactive' ? 'opacity-65 border-dashed border-slate-200 bg-slate-50/50' : 'border-slate-100'
                }`}
              >
                {/* Profile Title and department tagging */}
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3 text-xs">
                      <div className="w-11 h-11 bg-slate-100 rounded-xl font-extrabold text-slate-600 text-sm flex items-center justify-center">
                        {doc.name.replace('Dr. ', '').charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">{doc.name}</h4>
                        <span className="text-[10px] text-slate-450 block italic">{doc.specialization}</span>
                      </div>
                    </div>
                    {/* Active badges */}
                    <span className={`inline-flex items-center text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      doc.status === 'active' 
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                        : 'bg-rose-50 text-rose-500 border border-rose-100'
                    }`}>
                      {doc.status}
                    </span>
                  </div>

                  {/* Demographics details */}
                  <div className="space-y-1.5 text-xs text-slate-600 border-t border-b border-slate-50 py-3">
                    <p className="flex items-center space-x-1.5 select-all">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span>{doc.email}</span>
                    </p>
                    <p className="flex items-center space-x-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{doc.phone}</span>
                    </p>
                    <p className="flex items-center space-x-1.5 font-medium text-[11px] text-indigo-600">
                      <FolderHeart className="h-3.5 w-3.5 text-indigo-400" />
                      <span>{deptName}</span>
                    </p>
                  </div>
                </div>

                {/* Interaction Options panel */}
                <div className="flex items-center justify-between text-xs mt-4">
                  <span className="text-[10px] text-slate-400">Available: <strong>{doc.availability}</strong></span>
                  <div className="flex space-x-1.5 no-print">
                    <button 
                      onClick={() => handleOpenEdit(doc)}
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors"
                      title="Edit Specialist Credentials"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button 
                      onClick={() => handleToggleDeactivate(doc.id)}
                      className={`p-1.5 rounded-lg transition-colors text-xs font-semibold ${
                        doc.status === 'active' ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                      }`}
                    >
                      {doc.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Form Dialog Modal for Adding/Editing Doctor */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <form 
            onSubmit={handleSaveFormSubmit}
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 flex flex-col"
          >
            <div className="bg-[#f8fafd] px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Physiological Staffing Gate</span>
                <h4 className="text-base font-bold text-slate-850">
                  {editingDoctor ? `Modify Speciality Profile` : `Enroll Medical specialist`}
                </h4>
              </div>
              <button 
                type="button" 
                onClick={() => setIsFormOpen(false)} 
                className="p-1 px-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {/* Doctor Name */}
              <div>
                <label className="block text-slate-500 font-bold mb-1">Physician Full Name</label>
                <input 
                  type="text" 
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="e.g. Dr. Arthur Pendragon"
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl focus:border-blue-500"
                />
              </div>

              {/* Specialization */}
              <div>
                <label className="block text-slate-500 font-bold mb-1">Clinical Specialization</label>
                <input 
                  type="text" 
                  value={docSpecialization}
                  onChange={(e) => setDocSpecialization(e.target.value)}
                  placeholder="e.g. Pediatric Pulmonology"
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl focus:border-blue-500"
                />
              </div>

              {/* Department Option select */}
              <div>
                <label className="block text-slate-500 font-bold mb-1">Active Department assignment</label>
                <select 
                  value={docDeptId}
                  onChange={(e) => setDocDeptId(e.target.value)}
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl bg-white text-slate-700"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Email credentials</label>
                  <input 
                    type="email" 
                    value={docEmail}
                    onChange={(e) => setDocEmail(e.target.value)}
                    required
                    className="w-full px-3 py-1.8 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Contact Phone</label>
                  <input 
                    type="text" 
                    value={docPhone}
                    onChange={(e) => setDocPhone(e.target.value)}
                    className="w-full px-3 py-1.8 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Availability field */}
              <div>
                <label className="block text-slate-500 font-bold mb-1">Reporting Weekdays / Shift</label>
                <input 
                  type="text" 
                  value={docAvailability}
                  onChange={(e) => setDocAvailability(e.target.value)}
                  placeholder="e.g. Mon, Wed, Fri"
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl focus:border-blue-500"
                />
              </div>

            </div>

            {/* Actions Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end space-x-2">
              <button 
                type="button" 
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-750 font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 bg-blue-650 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs"
              >
                {editingDoctor ? 'Apply modifications' : 'Enroll physician'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
