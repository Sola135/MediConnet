import { useState, useMemo, FormEvent } from 'react';
import { 
  Calendar, Clock, Users, Plus, Check, Trash2, Edit2, ChevronLeft, 
  ChevronRight, ToggleLeft, ToggleRight, CheckCircle, AlertTriangle 
} from 'lucide-react';
import { HospitalSchedule, Doctor, Department } from '../types';

interface SchedulesViewProps {
  schedules: HospitalSchedule[];
  doctors: Doctor[];
  departments: Department[];
  onUpdateSchedules: (updated: HospitalSchedule[]) => void;
  onAddActivity: (text: string, type: 'appointment' | 'referral' | 'doctor' | 'system') => void;
}

export default function HospitalSchedulesView({
  schedules,
  doctors,
  departments,
  onUpdateSchedules,
  onAddActivity
}: SchedulesViewProps) {
  // Calendar overview states
  const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const [selectedDayTab, setSelectedDayTab] = useState<string>("Monday");

  // form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<HospitalSchedule | null>(null);

  const [formDoctorId, setFormDoctorId] = useState('');
  const [formDays, setFormDays] = useState<string[]>(['Monday']);
  const [formStartTime, setFormStartTime] = useState('09:00');
  const [formEndTime, setFormEndTime] = useState('17:00');
  const [formMaxPatients, setFormMaxPatients] = useState(10);
  const [formEnabled, setFormEnabled] = useState(true);

  // Group schedules matching active Weekday tab
  const activeDaySchedules = useMemo(() => {
    return schedules.filter(sch => sch.availableDays.includes(selectedDayTab));
  }, [schedules, selectedDayTab]);

  // Calendar summary counts for each day
  const dayStatsCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    WEEKDAYS.forEach(day => {
      counts[day] = schedules.filter(sch => sch.enabled && sch.availableDays.includes(day)).length;
    });
    return counts;
  }, [schedules]);

  const handleOpenCreate = () => {
    setEditingSchedule(null);
    setFormDoctorId(doctors[0]?.id || '');
    setFormDays([selectedDayTab]);
    setFormStartTime('09:05');
    setFormEndTime('17:00');
    setFormMaxPatients(10);
    setFormEnabled(true);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (sch: HospitalSchedule) => {
    setEditingSchedule(sch);
    setFormDoctorId(sch.doctorId);
    setFormDays(sch.availableDays);
    setFormStartTime(sch.startTime);
    setFormEndTime(sch.endTime);
    setFormMaxPatients(sch.maxPatients);
    setFormEnabled(sch.enabled);
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: FormEvent) => {
    e.preventDefault();
    if (!formDoctorId || formDays.length === 0) {
      alert('Please specify an actively enrolled physician and select at least one reporting weekday.');
      return;
    }

    const matchedDoc = doctors.find(doc => doc.id === formDoctorId);
    if (!matchedDoc) return;

    if (editingSchedule) {
      // Modify modes
      const updated = schedules.map(sch => {
        if (sch.id === editingSchedule.id) {
          onAddActivity(`Shift schedules updated for Dr. ${matchedDoc.name}.`, 'doctor');
          return {
            ...sch,
            doctorId: formDoctorId,
            doctorName: matchedDoc.name,
            departmentId: matchedDoc.departmentId,
            availableDays: formDays,
            startTime: formStartTime,
            endTime: formEndTime,
            maxPatients: formMaxPatients,
            enabled: formEnabled
          };
        }
        return sch;
      });
      onUpdateSchedules(updated);
    } else {
      // Create modes
      const newSch: HospitalSchedule = {
        id: `SCH-${Date.now().toString().slice(-4)}`,
        doctorId: formDoctorId,
        doctorName: matchedDoc.name,
        departmentId: matchedDoc.departmentId,
        availableDays: formDays,
        startTime: formStartTime,
        endTime: formEndTime,
        maxPatients: formMaxPatients,
        enabled: formEnabled
      };
      onUpdateSchedules([...schedules, newSch]);
      onAddActivity(`Assigned weekly shift parameters for Dr. ${matchedDoc.name}.`, 'doctor');
    }

    setIsFormOpen(false);
  };

  const handleDayCheckboxChange = (day: string) => {
    if (formDays.includes(day)) {
      setFormDays(formDays.filter(d => d !== day));
    } else {
      setFormDays([...formDays, day]);
    }
  };

  const handleDeleteSchedule = (schId: string, docName: string) => {
    const confirm = window.confirm(`Decommission all future appointment templates mapped to Dr. ${docName}?`);
    if (confirm) {
      const updated = schedules.filter(sch => sch.id !== schId);
      onUpdateSchedules(updated);
      onAddActivity(`Removed weekly scheduling template for Dr. ${docName}.`, 'system');
    }
  };

  const handleToggleEnabled = (schId: string) => {
    const updated = schedules.map(sch => {
      if (sch.id === schId) {
        const nextState = !sch.enabled;
        onAddActivity(`Weekly templates for Dr. ${sch.doctorName} were ${nextState ? 'enabled' : 'temporarily put on hold'}.`, 'system');
        return { ...sch, enabled: nextState };
      }
      return sch;
    });
    onUpdateSchedules(updated);
  };

  return (
    <div className="space-y-6">
      {/* Search/Calendar layout commands */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-850">Physician Coverage Schedules</h3>
          <p className="text-xs text-slate-400">Map consultation shift days, adjust patient caps, and review specialist coverage rosters</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-750 text-white font-bold rounded-xl text-xs flex items-center space-x-1 hover:shadow-md transition-all self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Formulate Weekly Schedule</span>
        </button>
      </div>

      {/* Week Day calendar selection tabs */}
      <div className="bg-[#f8f9fc] p-1.5 rounded-2xl flex flex-wrap gap-1 border border-slate-100">
        {WEEKDAYS.map((day) => {
          const countActive = dayStatsCounts[day] || 0;
          return (
            <button
              key={day}
              onClick={() => setSelectedDayTab(day)}
              className={`flex-1 min-w-[90px] px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center space-y-0.5 ${
                selectedDayTab === day 
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-100' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'
              }`}
            >
              <span>{day.slice(0, 3)}</span>
              <span className={`text-[10px] font-medium ${selectedDayTab === day ? 'text-blue-500' : 'text-slate-400'}`}>
                ({countActive} Specialists)
              </span>
            </button>
          );
        })}
      </div>

      {/* Roster for the active day */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800">Coverage Roster — {selectedDayTab}</h4>
            <p className="text-[11.5px] text-slate-400">Doctors available for consultations on {selectedDayTab}</p>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 bg-white px-2.5 py-1 rounded-lg border border-slate-100">
            {activeDaySchedules.length} templates
          </span>
        </div>

        {/* Directory cards */}
        <div className="divide-y divide-slate-100 text-xs">
          {activeDaySchedules.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-400 font-medium">
              <Calendar className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <span>No specialist shift coverages currently logged for {selectedDayTab}.</span>
              <p className="text-[11px] text-slate-400 mt-1">Click Formulate above to append shift mappings.</p>
            </div>
          ) : (
            activeDaySchedules.map((sch) => {
              const deptName = departments.find(d => d.id === sch.departmentId)?.name || 'General Wing';
              return (
                <div key={sch.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/25 transition-colors gap-4">
                  
                  {/* Doctor Info */}
                  <div className="flex items-center space-x-3.5">
                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                      {sch.doctorName.replace('Dr. ', '').charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{sch.doctorName}</p>
                      <div className="flex items-center space-x-2 mt-0.5 text-[11px] text-slate-450">
                        <span className="font-semibold text-indigo-650">{deptName}</span>
                        <span>•</span>
                        <span className="font-mono">{sch.id}</span>
                      </div>
                    </div>
                  </div>

                  {/* Time shift details */}
                  <div className="flex flex-wrap items-center gap-4 sm:gap-10 text-[11px]">
                    {/* Time slots */}
                    <div className="flex items-center space-x-2 text-slate-650">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <div>
                        <span className="text-slate-400 text-[10px] block font-bold uppercase">Work Hours</span>
                        <span className="font-bold text-slate-800">{sch.startTime} — {sch.endTime}</span>
                      </div>
                    </div>

                    {/* Patience Limit cap */}
                    <div className="flex items-center space-x-2 text-slate-650">
                      <Users className="h-4 w-4 text-slate-400" />
                      <div>
                        <span className="text-slate-400 text-[10px] block font-bold uppercase">Max Patients Cap</span>
                        <span className="font-bold text-slate-800">{sch.maxPatients} Patients / day</span>
                      </div>
                    </div>
                  </div>

                  {/* Operations actions */}
                  <div className="flex items-center justify-end space-x-2 no-print">
                    <button 
                      onClick={() => handleToggleEnabled(sch.id)}
                      className={`p-1 px-2.5 rounded-xl font-bold transition-all text-[11px] ${
                        sch.enabled 
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                          : 'bg-amber-50 text-amber-500 border border-amber-100'
                      }`}
                    >
                      {sch.enabled ? 'Roster: Active' : 'Roster: Suspended'}
                    </button>
                    
                    <button 
                      onClick={() => handleOpenEdit(sch)}
                      className="p-1.5 border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-all"
                      title="Edit shift values"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    
                    <button 
                      onClick={() => handleDeleteSchedule(sch.id, sch.doctorName)}
                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all"
                      title="Deconstruct weekly template"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Editing Dialog Modal container */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <form 
            onSubmit={handleSaveForm}
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 flex flex-col"
          >
            <div className="bg-[#f8fafd] px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Shift Setup Desk</span>
                <h4 className="text-base font-bold text-slate-800">
                  {editingSchedule ? `Modify shift attributes` : `Formulate Week shift template`}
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
              {/* Doctor Selection */}
              <div>
                <label className="block text-slate-550 font-bold mb-1">Assigned Specialist</label>
                <select 
                  value={formDoctorId}
                  onChange={(e) => setFormDoctorId(e.target.value)}
                  className="w-full px-3 py-1.8 border border-slate-200 rounded-xl bg-white text-slate-700"
                >
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({departments.find(dept => dept.id === d.departmentId)?.name || 'General Wing'})</option>
                  ))}
                </select>
              </div>

              {/* Day selection checkboxes */}
              <div>
                <label className="block text-slate-550 font-bold mb-1.5">Weekday Schedule Allocations</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100/70">
                  {WEEKDAYS.map((day) => (
                    <label key={day} className="flex items-center space-x-1.5 cursor-pointer text-[10px] font-medium text-slate-600">
                      <input 
                        type="checkbox"
                        checked={formDays.includes(day)}
                        onChange={() => handleDayCheckboxChange(day)}
                        className="rounded-md ring-blue-200"
                      />
                      <span>{day.slice(0, 3)}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Start & End shift times */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-550 font-bold mb-1">Shift Start Time</label>
                  <input 
                    type="time" 
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    required
                    className="w-full px-3 py-1.8 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-slate-550 font-bold mb-1">Shift End Time</label>
                  <input 
                    type="time" 
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    required
                    className="w-full px-3 py-1.8 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {/* Max patients input & Toggle Enabled */}
              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-slate-550 font-bold mb-1">Max Daily Patients Cap</label>
                  <input 
                    type="number" 
                    min={1}
                    max={100}
                    value={formMaxPatients}
                    onChange={(e) => setFormMaxPatients(parseInt(e.target.value))}
                    required
                    className="w-full px-3 py-1.8 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-550 font-bold mb-1">rOSTER STATE</label>
                  <div className="flex items-center space-x-2 mt-2">
                    <button 
                      type="button" 
                      onClick={() => setFormEnabled(!formEnabled)}
                      className="text-slate-500 font-bold"
                    >
                      {formEnabled ? (
                        <span className="flex items-center space-x-1 text-emerald-600">
                          <Check className="h-4 w-4 font-bold" />
                          <span>Active / On-duty</span>
                        </span>
                      ) : (
                        <span className="flex items-center space-x-1 text-amber-500">
                          <AlertTriangle className="h-4 w-4" />
                          <span>Hold / Off-duty</span>
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal actions footer */}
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
                className="px-4 py-2 bg-blue-600 hover:bg-blue-750 text-white rounded-xl font-bold shadow-xs transition-all"
              >
                {editingSchedule ? 'Apply Shift values' : 'Secure Shift Template'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
