import { useState, useMemo, FormEvent } from 'react';
import { 
  Send, Phone, Bell, CheckCircle, RefreshCw, AlertTriangle, 
  Settings, MessageSquare, Clipboard, MailCheck, ShieldCheck, MailWarning 
} from 'lucide-react';
import { SmsLog, HospitalPatient, Appointment } from '../types';

interface SmsNotificationsViewProps {
  smsLogs: SmsLog[];
  patients: HospitalPatient[];
  appointments: Appointment[];
  notificationFeed: Array<{ id: string; text: string; time: string; type: string }>;
  onUpdateSmsLogs: (updated: SmsLog[]) => void;
  onAddActivity: (text: string, type: 'appointment' | 'referral' | 'doctor' | 'system') => void;
}

export default function HospitalSmsNotificationsView({
  smsLogs,
  patients,
  appointments,
  notificationFeed,
  onUpdateSmsLogs,
  onAddActivity
}: SmsNotificationsViewProps) {
  // recipient criteria
  const [recipientType, setRecipientType] = useState<'single' | 'multiple_all' | 'multiple_today'>('single');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  
  // templates / presets mapping
  const [selectedTemplate, setSelectedTemplate] = useState<string>('custom');
  const [smsMessage, setSmsMessage] = useState('');
  const [smsCategory, setSmsCategory] = useState<'reminder' | 'notice' | 'emergency' | 'custom'>('custom');

  // Search logs
  const [logSearch, setLogSearch] = useState('');

  // Filtering matching logs
  const filteredLogs = useMemo(() => {
    return smsLogs.filter(log => {
      return (
        log.patientName.toLowerCase().includes(logSearch.toLowerCase()) ||
        log.phone.toLowerCase().includes(logSearch.toLowerCase()) ||
        log.message.toLowerCase().includes(logSearch.toLowerCase())
      );
    });
  }, [smsLogs, logSearch]);

  // Handle template selection change to auto-fill message body
  const handleTemplateChange = (templateKey: string) => {
    setSelectedTemplate(templateKey);
    let sampleText = '';
    
    if (templateKey === 'reminder') {
      sampleText = 'Reminder: Your diagnostic clinical consultation with MediConnect Specialists is scheduled for today in Bldg A. Please report 15 mins prior in compliance with safety frameworks.';
      setSmsCategory('reminder');
    } else if (templateKey === 'reschedule') {
      sampleText = 'MediConnect Alert: Due to clinical room re-allocations, your upcoming consultation slot has been rescheduled. Log into your Patient Portal for updated timeslots.';
      setSmsCategory('notice');
    } else if (templateKey === 'emergency') {
      sampleText = 'CRITICAL HEALTH ALERT: Extreme health clinic closure modifications today. Stand by for specialist teleconsult options or call hospital coordinates at 1-800-MC.';
      setSmsCategory('emergency');
    } else {
      sampleText = '';
      setSmsCategory('custom');
    }

    setSmsMessage(sampleText);
  };

  const handleSendSms = (e: FormEvent) => {
    e.preventDefault();
    if (!smsMessage.trim()) {
      alert('Kindly write an alert message body before sending.');
      return;
    }

    let targets: Array<{ name: string; phone: string }> = [];

    if (recipientType === 'single') {
      const p = patients.find(pat => pat.id === selectedPatientId);
      if (!p) {
        alert('Kindly select a recipient from the registered clinical directory.');
        return;
      }
      targets.push({ name: p.fullName, phone: p.phoneNumber });
    } else if (recipientType === 'multiple_today') {
      // Find matches scheduled for today
      const todayNames = appointments.filter(a => a.date === '2026-06-19').map(a => a.patientName);
      patients.forEach(p => {
        if (todayNames.includes(p.fullName)) {
          targets.push({ name: p.fullName, phone: p.phoneNumber });
        }
      });
      if (targets.length === 0) {
        alert('No active patients registered for consultation today.');
        return;
      }
    } else {
      // Group all patients
      patients.forEach(p => {
        targets.push({ name: p.fullName, phone: p.phoneNumber });
      });
    }

    // Map targets to SMS Logs
    const timestamp = 'Today, ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const newLogs: SmsLog[] = targets.map((t, idx) => ({
      id: `SMS-${Date.now().toString().slice(-4)}-${idx}`,
      patientName: t.name,
      phone: t.phone,
      message: smsMessage,
      timestamp,
      status: 'delivered' as const,
      category: smsCategory
    }));

    onUpdateSmsLogs([...newLogs, ...smsLogs]);
    onAddActivity(`Disseminated ${targets.length} SMS alert notifications. Recipient scope: ${recipientType.toUpperCase()}`, 'system');

    // Reset controls
    setSmsMessage('');
    setSelectedTemplate('custom');
    alert(`Successfully queued and sent ${targets.length} SMS alerts!`);
  };

  return (
    <div className="space-y-6">
      
      {/* Dynamic Notifications Center Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Real-time System Feed alerts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-50 pb-3">
            <Bell className="h-5 w-5 text-indigo-500 animate-bounce" />
            <h4 className="text-sm font-bold text-slate-800">MediConnect Realtime Audit Notifications</h4>
          </div>
          <div className="space-y-3.5 max-h-[160px] overflow-y-auto pr-1">
            {notificationFeed.map((feed) => (
              <div key={feed.id} className="flex space-x-2.5 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 flex-shrink-0"></span>
                <div className="flex-1">
                  <p className="text-slate-700 font-medium">{feed.text}</p>
                  <span className="text-[10px] text-slate-400 font-medium block">{feed.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Campaign Statistics summary card */}
        <div className="bg-slate-800 text-white p-5 rounded-2xl shadow-md space-y-2 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold tracking-wide uppercase text-slate-400">Alert Center KPIs</h4>
            <div className="mt-2 text-2xl font-black text-white flex items-baseline space-x-1">
              <span>{smsLogs.length}</span>
              <span className="text-xs font-semibold text-slate-400">Total logs queued</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Global delivery success performance evaluates above <strong>98.4%</strong>.</p>
          </div>
          <div className="text-[10px] font-mono text-slate-500 bg-slate-900 p-2.5 rounded-xl border border-slate-700">
            Node status: ● 100% ONLINE
          </div>
        </div>
      </div>

      {/* Disseminator alert form & History list logs split screen */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Right side form: Send notifications alert */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 space-y-4 flex flex-col">
          <div className="border-b border-slate-50 pb-2">
            <h4 className="text-sm font-bold text-slate-800">Send Patient SMS Alert</h4>
            <p className="text-[11px] text-slate-405">Configure recipients and trigger priority message loops</p>
          </div>

          <form onSubmit={handleSendSms} className="space-y-3.5 text-xs">
            {/* Recipient category selector */}
            <div>
              <label className="block text-slate-500 font-bold mb-1">Select Recipients</label>
              <select 
                value={recipientType}
                onChange={(e) => setRecipientType(e.target.value as any)}
                className="w-full px-3 py-1.8 border border-slate-200 bg-white rounded-xl text-slate-700"
              >
                <option value="single">Single Patient</option>
                <option value="multiple_today">All Patients Consulted Today ({appointments.filter(a => a.date === '2026-06-19').length})</option>
                <option value="multiple_all">All Enrolled Directory Contacts ({patients.length})</option>
              </select>
            </div>

            {/* Recipient patient choice (visible only if single patient) */}
            {recipientType === 'single' && (
              <div>
                <label className="block text-slate-500 font-bold mb-1">Target Patient</label>
                <select 
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  required
                  className="w-full px-3 py-1.8 border border-slate-200 bg-white rounded-xl text-slate-705 text-xs"
                >
                  <option value="">Choose recipient...</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.fullName} ({p.phoneNumber})</option>
                  ))}
                </select>
              </div>
            )}

            {/* Template choose options */}
            <div>
              <label className="block text-slate-500 font-bold mb-1">Select Custom Template Presets</label>
              <select 
                value={selectedTemplate}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="w-full px-3 py-1.8 border border-slate-200 bg-white rounded-xl text-slate-705"
              >
                <option value="custom">Custom SMS (No template)</option>
                <option value="reminder">Appointment Attendance Reminder</option>
                <option value="reschedule">Schedule Modification Notice</option>
                <option value="emergency">Emergency Clinic Interruption Warning</option>
              </select>
            </div>

            {/* Message Body text area */}
            <div>
              <label className="block text-slate-500 font-bold mb-1">Sms Message Body</label>
              <textarea 
                rows={4}
                value={smsMessage}
                onChange={(e) => setSmsMessage(e.target.value)}
                placeholder="Compose custom patient alert, template, warnings here..."
                required
                className="w-full text-xs p-3 border border-slate-200 rounded-xl placeholder:text-slate-400"
              ></textarea>
              <span className="text-[10px] text-slate-400 block mt-1 text-right">Characters: {smsMessage.length}</span>
            </div>

            {/* SMS Type tags */}
            <div>
              <label className="block text-slate-500 font-bold mb-1">Priority Categorization Tag</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {['reminder', 'notice', 'emergency', 'custom'].map((cat) => (
                  <button 
                    key={cat}
                    type="button"
                    onClick={() => setSmsCategory(cat as any)}
                    className={`px-3 py-1 rounded-lg text-[10px] uppercase font-bold border transition-all ${
                      smsCategory === cat 
                        ? 'bg-blue-600 text-white border-blue-600' 
                        : 'bg-white text-slate-650 border-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* send buttons */}
            <button 
              type="submit" 
              className="w-full px-4 py-2 bg-slate-800 hover:bg-slate-900 border border-slate-900 text-white rounded-xl font-bold transition-all flex items-center justify-center space-x-1.5 shadow-xs hover:shadow-md"
            >
              <Send className="h-4 w-4" />
              <span>Queue & Disseminate SMS</span>
            </button>

          </form>
        </div>

        {/* Left side table: SMS Outbox log */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-xs flex flex-col max-h-[640px]">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-450 block">SMS Outbox Log</span>
              <p className="text-[11px] text-slate-400 italic">Audit trail of critical diagnostic SMS loops</p>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Filter logs by name / phone..." 
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="px-2.5 py-1 text-[11px] border border-slate-200 rounded-lg placeholder:text-slate-450 text-slate-700 bg-white"
              />
            </div>
          </div>

          <div className="overflow-y-auto divide-y divide-slate-100 text-xs flex-1">
            {filteredLogs.length === 0 ? (
              <div className="p-16 text-center text-slate-400 font-medium">
                No outbound alerts match query.
              </div>
            ) : (
              filteredLogs.map((log) => {
                let catBadge = 'bg-blue-50 text-blue-600 border-blue-100';
                if (log.category === 'emergency') catBadge = 'bg-rose-50 text-rose-600 border-rose-100';
                if (log.category === 'notice') catBadge = 'bg-cyan-50 text-cyan-705 border-cyan-100';

                return (
                  <div key={log.id} className="p-4 flex flex-col sm:flex-row gap-3 hover:bg-slate-50/20 transition-colors">
                    {/* Log details */}
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between text-xs">
                        <strong className="text-slate-900">{log.patientName} ({log.phone})</strong>
                        <span className="text-[10px] text-slate-403 font-mono">{log.timestamp}</span>
                      </div>
                      <p className="text-slate-650 italic leading-relaxed text-xs">"{log.message}"</p>
                    </div>

                    {/* Delivery badges */}
                    <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center gap-1.5 flex-shrink-0">
                      <span className={`inline-flex px-1.8 py-0.2 rounded-md font-bold text-[9px] uppercase border ${catBadge}`}>
                        {log.category}
                      </span>
                      <span className="inline-flex items-center space-x-1 font-semibold text-[10px] text-emerald-600">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Delivered</span>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
