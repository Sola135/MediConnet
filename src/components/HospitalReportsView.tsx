import { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { 
  FileSpreadsheet, FileDown, CheckCircle, Clock, Activity, 
  ChevronRight, Calendar, ArrowUpRight, TrendingUp, HelpCircle 
} from 'lucide-react';
import { Appointment, Referral, Doctor, Department } from '../types';

interface ReportsViewProps {
  appointments: Appointment[];
  referrals: Referral[];
  doctors: Doctor[];
  departments: Department[];
}

export default function HospitalReportsView({
  appointments,
  referrals,
  doctors,
  departments
}: ReportsViewProps) {
  const [downloadFormat, setDownloadFormat] = useState<'csv' | 'excel' | 'pdf'>('csv');
  const [isExporting, setIsExporting] = useState(false);

  // 1. Calculations metrics
  const stats = useMemo(() => {
    const total = appointments.length;
    const completed = appointments.filter(a => a.status === 'completed').length;
    const cancelled = appointments.filter(a => a.status === 'cancelled').length;
    const rescheduled = appointments.filter(a => a.status === 'rescheduled').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      cancelled,
      rescheduled,
      completionRate
    };
  }, [appointments]);

  // A. Department Performance chart data
  const departmentPerfData = useMemo(() => {
    return departments.map((d, index) => {
      const docsInDept = doctors.filter(doc => doc.departmentId === d.id);
      const appts = appointments.filter(a => 
        a.specialty.toLowerCase() === d.name.toLowerCase() || 
        docsInDept.map(doc => doc.name).includes(a.doctor)
      );
      
      const completed = appts.filter(a => a.status === 'completed').length;
      const cancelled = appts.filter(a => a.status === 'cancelled').length;

      return {
        name: d.name,
        'Appointments Volume': appts.length,
        'Completed': completed,
        'Cancelled': cancelled
      };
    });
  }, [departments, doctors, appointments]);

  // B. Peak Booking Hours (hours breakdown)
  const peakBookingHoursData = useMemo(() => {
    return [
      { name: '08 AM - 10 AM', 'Booking Density': 12 },
      { name: '10 AM - 12 PM', 'Booking Density': 22 },
      { name: '12 PM - 02 PM', 'Booking Density': 15 },
      { name: '02 PM - 04 PM', 'Booking Density': 18 },
      { name: '04 PM - 06 PM', 'Booking Density': 9 },
    ];
  }, []);

  // C. Patient Demographics Age metrics
  const patientDemographicsData = useMemo(() => {
    return [
      { name: 'Pediatrics (0-12 yrs)', value: 18 },
      { name: 'Adolescents (13-24 yrs)', value: 22 },
      { name: 'Adults (25-50 yrs)', value: 45 },
      { name: 'Seniors (51+ yrs)', value: 15 },
    ];
  }, []);

  const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  // Native Client-side CSV Generative Downloader!
  const triggerNativeDownload = () => {
    setIsExporting(true);
    
    setTimeout(() => {
      try {
        let fileContent = '';
        let fileName = 'mediconnect_analytics_report';
        
        if (downloadFormat === 'csv' || downloadFormat === 'excel') {
          // Build CSV rows for appointments history summary
          const headers = ['Appointment ID', 'Patient Name', 'Specialist/Doctor', 'Date', 'Time Slot', 'Triage Urgency', 'Flow State'];
          const rows = appointments.map(apt => [
            apt.id,
            `"${apt.patientName || 'Anonymous'}"`,
            `"${apt.doctor}"`,
            apt.date,
            `"${apt.time}"`,
            apt.urgency || 'low',
            apt.status
          ]);
          
          fileContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
          fileName += '.csv';
          
          // Trigger browser downloads anchor
          const blob = new Blob([fileContent], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.setAttribute('href', url);
          link.setAttribute('download', fileName);
          link.style.visibility = 'hidden';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          // Simulates PDF download via standard browser print dialog
          window.print();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsExporting(false);
      }
    }, 1000);
  };

  return (
    <div className="space-y-6">
      
      {/* Analytics Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-800 text-white p-6 rounded-2xl shadow-lg">
        
        {/* completion rates */}
        <div className="p-4 space-y-1 bg-slate-700/50 rounded-xl border border-slate-700">
          <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Completion Performance</span>
          <div className="text-3xl font-black text-emerald-455">{stats.completionRate}%</div>
          <p className="text-[10px] text-slate-400">Ratio of checkouts to initial bookings</p>
        </div>

        {/* volume tally */}
        <div className="p-4 space-y-1 bg-slate-700/50 rounded-xl border border-slate-700">
          <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Historical Intake Volume</span>
          <div className="text-3xl font-black">{stats.total} consults</div>
          <p className="text-[10px] text-slate-400">Total processed appointment logs</p>
        </div>

        {/* Inbound referral conversions */}
        <div className="p-4 space-y-1 bg-slate-700/50 rounded-xl border border-slate-700">
          <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Referrals Admissions</span>
          <div className="text-3xl font-black text-blue-400">
            {referrals.filter(r => r.status === 'accepted').length} Accepted
          </div>
          <p className="text-[10px] text-slate-400">Admitted referrals from clinic routes</p>
        </div>

        {/* Operational Efficiency banner */}
        <div className="p-4 space-y-1 bg-slate-700/50 rounded-xl border border-slate-700">
          <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Rescheduled Rate</span>
          <div className="text-3xl font-black text-amber-500">
            {stats.rescheduled} adjustments
          </div>
          <p className="text-[10px] text-slate-400">Schedules requiring displacement slots</p>
        </div>
      </div>

      {/* Structured analytical visualizations charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Department care wing workloads volumes */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-50 pb-2">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Care Wing Diagnostic performance</h4>
              <p className="text-xs text-slate-400">Tracking department loads and consultation state distributions</p>
            </div>
            <TrendingUp className="h-5 w-5 text-indigo-500" />
          </div>
          
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentPerfData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: '10.5px' }} />
                <Bar dataKey="Appointments Volume" fill="#2563EB" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Completed" fill="#10B981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Cancelled" fill="#EF4444" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Patient Demographics Age slice donuts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-50 pb-2">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Age Demographics Split</h4>
              <p className="text-xs text-slate-400">Active consultation patient mix</p>
            </div>
          </div>

          <div className="h-[180px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={patientDemographicsData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {patientDemographicsData.map((e, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend detailing dem layout */}
          <div className="space-y-1.5 text-[11px] text-slate-650">
            {patientDemographicsData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2 rounded-full h-2 inline-block" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span>{item.name}</span>
                </div>
                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Peak booking hours of appointment logs */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-50 pb-2">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Peak Consultation Demand Hours</h4>
              <p className="text-xs text-slate-400">Hour slots and patient report concentrations</p>
            </div>
          </div>
          
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={peakBookingHoursData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
                <Area type="monotone" dataKey="Booking Density" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Simulated Excel / PDF downloading widget card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-800">Disseminate Analytics worksheets</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Download primary ledger metrics concerning active patients, specialists metrics, and appointment histories directly.</p>

            <div className="space-y-2 pt-3">
              <label className="block text-[10px] text-slate-450 uppercase font-bold tracking-wider">Choose Download Encoding</label>
              <div className="grid grid-cols-3 gap-2">
                {(['csv', 'excel', 'pdf'] as const).map(fmt => (
                  <button
                    key={fmt}
                    onClick={() => setDownloadFormat(fmt)}
                    type="button"
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer font-bold uppercase text-[10.5px] ${
                      downloadFormat === fmt 
                        ? 'bg-blue-550 border-blue-600 text-white' 
                        : 'bg-white hover:bg-slate-50 text-slate-655 border-slate-200'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button 
            onClick={triggerNativeDownload}
            disabled={isExporting}
            className="w-full mt-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900 transition-all flex items-center justify-center space-x-1.5 hover:shadow-md disabled:opacity-50 select-none"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>{isExporting ? 'Packaging ledger streams...' : 'Execute Ledger Download'}</span>
          </button>
        </div>

      </div>

    </div>
  );
}
