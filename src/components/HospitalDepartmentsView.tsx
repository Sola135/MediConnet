import { useState, useMemo, FormEvent } from 'react';
import { 
  Building2, Search, Edit2, Trash2, CheckCircle, XCircle, 
  Plus, Sparkles, HardHat, FileText, ShieldCheck, Heart 
} from 'lucide-react';
import { Department, Doctor } from '../types';

interface DepartmentsViewProps {
  departments: Department[];
  doctors: Doctor[];
  onUpdateDepartments: (updated: Department[]) => void;
  onAddActivity: (text: string, type: 'appointment' | 'referral' | 'doctor' | 'system') => void;
}

export default function HospitalDepartmentsView({
  departments,
  doctors,
  onUpdateDepartments,
  onAddActivity
}: DepartmentsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // form States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);

  const [deptName, setDeptName] = useState('');
  const [deptDesc, setDeptDesc] = useState('');
  const [deptHead, setDeptHead] = useState('');
  const [deptStatus, setDeptStatus] = useState<'active' | 'inactive'>('active');

  // Search filter
  const filteredDepartments = useMemo(() => {
    return departments.filter(d => {
      return (
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.head.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [departments, searchTerm]);

  // Form setup
  const handleOpenCreate = () => {
    setEditingDept(null);
    setDeptName('');
    setDeptDesc('');
    setDeptHead('');
    setDeptStatus('active');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (dept: Department) => {
    setEditingDept(dept);
    setDeptName(dept.name);
    setDeptDesc(dept.description);
    setDeptHead(dept.head);
    setDeptStatus(dept.status);
    setIsFormOpen(true);
  };

  const handleSaveSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!deptName || !deptHead) {
      alert('Please compile Name and Head clinical lead fields.');
      return;
    }

    if (editingDept) {
      // Edit modes
      const updated = departments.map(d => {
        if (d.id === editingDept.id) {
          onAddActivity(`Care Wing credentials updated for Department ${deptName}.`, 'system');
          return {
            ...d,
            name: deptName,
            description: deptDesc,
            head: deptHead,
            status: deptStatus
          };
        }
        return d;
      });
      onUpdateDepartments(updated);
    } else {
      // Add modes
      const newD: Department = {
        id: `dept_${Date.now().toString().slice(-6)}`,
        name: deptName,
        description: deptDesc,
        head: deptHead,
        status: deptStatus
      };
      onUpdateDepartments([...departments, newD]);
      onAddActivity(`Commissioned new Clinical Department Wing: ${deptName}.`, 'system');
    }

    setIsFormOpen(false);
  };

  const handleDeleteDept = (deptId: string, deptName: string) => {
    // Check if there are active doctors of that department first as alert safeguards
    const activeStaffCount = doctors.filter(doc => doc.departmentId === deptId).length;
    if (activeStaffCount > 0) {
      alert(`Cannot decommission department ${deptName}. There are still ${activeStaffCount} active medical specialist staff assigned.`);
      return;
    }

    const confirm = window.confirm(`Are you absolutely sure you want to delete and decommission department: ${deptName}? This cannot be undone.`);
    if (confirm) {
      const updated = departments.filter(d => d.id !== deptId);
      onUpdateDepartments(updated);
      onAddActivity(`Decommissioned Department care wing: ${deptName}.`, 'system');
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters & Command Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Clinical Wings / Departments</h3>
          <p className="text-xs text-slate-400">Configure medical specialties, assign clinical chairs, and track active staff volumes</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-402">
              <Search className="h-4 w-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search active care wings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400"
            />
          </div>

          <button 
            onClick={handleOpenCreate}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1 hover:shadow-md transition-all whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Create Department</span>
          </button>
        </div>
      </div>

      {/* Grid displays of departments */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDepartments.length === 0 ? (
          <div className="col-span-full text-center py-16 bg-white border border-slate-100 rounded-2xl text-slate-400 text-xs font-medium">
            No departments match choice filter options.
          </div>
        ) : (
          filteredDepartments.map(dept => {
            // Count physicians dynamically
            const activePhysiciansCount = doctors.filter(doc => doc.departmentId === dept.id).length;
            
            return (
              <div 
                key={dept.id}
                className={`bg-white border rounded-2xl p-5 hover:shadow-md transition-all flex flex-col justify-between ${
                  dept.status === 'inactive' ? 'opacity-70 border-dashed border-slate-200 bg-slate-50/50' : 'border-slate-100'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                      <Building2 className="h-5 w-5" />
                    </div>
                    {/* Status badge */}
                    <span className={`inline-flex items-center text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase border ${
                      dept.status === 'active' 
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                        : 'bg-rose-50 text-rose-500 border-rose-100'
                    }`}>
                      {dept.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-slate-805 tracking-tight">{dept.name}</h4>
                    <p className="text-slate-500 text-xs mt-1 selection:bg-yellow-200 leading-relaxed min-h-[48px]">
                      {dept.description || 'No diagnostic clinical mandate outlined. Click Edit to append clinical specifications.'}
                    </p>
                  </div>

                  {/* dynamic stats */}
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-600">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Clinical Chair</span>
                      <span className="font-semibold text-slate-800 truncate block">{dept.head || 'Unfilled'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Assigned staff</span>
                      <span className="font-bold text-slate-850 block">{activePhysiciansCount} Specialists</span>
                    </div>
                  </div>
                </div>

                {/* operations actions */}
                <div className="flex items-center justify-end space-x-1.5 mt-5 border-t border-slate-50 pt-3 text-xs no-print">
                  <button 
                    onClick={() => handleOpenEdit(dept)}
                    className="p-1 px-2.5 border border-slate-200 text-slate-650 hover:bg-slate-50 rounded-xl font-semibold transition-all inline-flex items-center space-x-1 select-none"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Edit Wing</span>
                  </button>
                  <button 
                    onClick={() => handleDeleteDept(dept.id, dept.name)}
                    className="p-1 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-semibold transition-all inline-flex items-center space-x-1"
                    title="Decommission Department Map"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Decommission</span>
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Editing Dialog Modal container */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <form 
            onSubmit={handleSaveSubmit}
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 flex flex-col"
          >
            <div className="bg-[#f8fafd] px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Department Commission Console</span>
                <h4 className="text-base font-bold text-slate-800">
                  {editingDept ? `Modify Department details` : `Commission Care Wing`}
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
              {/* Dept Name */}
              <div>
                <label className="block text-slate-500 font-bold mb-1">Department Care Name</label>
                <input 
                  type="text" 
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="e.g. Ophthalmology Center"
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl"
                />
              </div>

              {/* Head / Chair */}
              <div>
                <label className="block text-slate-500 font-bold mb-1">Wing Clinical Director / Head</label>
                <input 
                  type="text" 
                  value={deptHead}
                  onChange={(e) => setDeptHead(e.target.value)}
                  placeholder="e.g. Dr. Catherine Blake"
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl"
                />
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-slate-500 font-bold mb-1">Department Commission Status</label>
                <select 
                  value={deptStatus}
                  onChange={(e) => setDeptStatus(e.target.value as 'active' | 'inactive')}
                  className="w-full px-3 py-1.8 border border-slate-200 bg-white rounded-xl text-slate-700"
                >
                  <option value="active">Active & Operational</option>
                  <option value="inactive">Temporarily Suspended</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-slate-500 font-bold mb-1">Clinical Mandate & Specialty Description</label>
                <textarea 
                  rows={3}
                  value={deptDesc}
                  onChange={(e) => setDeptDesc(e.target.value)}
                  placeholder="Summarize diagnostics focus, trauma operations, orthopaedic equipment status..."
                  className="w-full p-3 border border-slate-200 rounded-xl focus:border-blue-500 text-xs"
                ></textarea>
              </div>
            </div>

            {/* Form footer actions */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end space-x-2">
              <button 
                type="button" 
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 bg-blue-600 hover:bg-blue-750 text-white rounded-xl font-bold shadow-xs hover:shadow-md transition-all"
              >
                {editingDept ? 'Apply modifications' : 'Add Care Wing'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
