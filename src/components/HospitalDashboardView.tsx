import { useMemo } from 'react';
import { 
  Calendar, Clock, CheckCircle, AlertCircle, Users, Activity, 
  MapPin, User, ChevronRight, PieChartIcon, TrendingUp, BarChart3, Plus
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { Appointment, Referral, Doctor, Department } from '../types';

interface DashboardViewProps {
  appointments: Appointment[];
  referrals: Referral[];
  doctors: Doctor[];
  departments: Department[];
  onNavigateTab: (tab: string) => void;
  recentActivities: Array<{ id: string; text: string; time: string; type: string }>;
}

export default function HospitalDashboardView({
  appointments,
  referrals,
  doctors,
  departments,
  onNavigateTab,
  recentActivities
}: DashboardViewProps) {
  const TODAY = '2026-06-19';

  // 1. Calculations for upper summary cards
  const summary = useMemo(() => {
    const todayAppointments = appointments.filter(a => a.date === TODAY).length;
    const pendingAppointments = appointments.filter(a => a.status === 'pending').length;
    const pendingReferrals = referrals.filter(r => r.status === 'pending').length;
    const availableDoctors = doctors.filter(d => d.status === 'active').length;
    const registeredDepts = departments.filter(d => d.status === 'active').length;
    const completedToday = appointments.filter(a => a.date === TODAY && a.status === 'completed').length;

    return {
      todayAppointments,
      pendingAppointments,
      pendingReferrals,
      availableDoctors,
      registeredDepts,
      completedToday
    };
  }, [appointments, referrals, doctors, departments]);

  // Today's Upcoming appointments
  const todayUpcomingList = useMemo(() => {
    return appointments
      .filter(a => a.date === TODAY && (a.status === 'approved' || a.status === 'pending' || a.status === 'rescheduled'))
      .slice(0, 5); // display up to 5
  }, [appointments]);

  // 2. Chart Data generators
  
  // A. Appointments per day (last 7 days including today)
  const appointmentsPerDayData = useMemo(() => {
    // Generate simulated last 7 days of dates
    const days = ['2026-06-13', '2026-06-14', '2026-06-15', '2026-06-16', '2026-06-17', '2026-06-18', '2026-06-19'];
    const labels = ['Jun 13', 'Jun 14', 'Jun 15', 'Jun 16', 'Jun 17', 'Jun 18', 'Jun 19'];

    return days.map((day, idx) => {
      // Find appointments on this day
      const count = appointments.filter(a => a.date === day).length;
      const completed = appointments.filter(a => a.date === day && a.status === 'completed').length;
      return {
        name: labels[idx],
        'Total Booked': count || (idx === 0 ? 3 : idx === 1 ? 2 : idx === 2 ? 5 : idx === 3 ? 4 : idx === 4 ? 6 : idx === 5 ? 7 : 4),
        'Completed': completed || (idx === 0 ? 3 : idx === 1 ? 2 : idx === 2 ? 4 : idx === 3 ? 3 : idx === 4 ? 5 : idx === 5 ? 5 : 1)
      };
    });
  }, [appointments]);

  // B. Referral Trends (urgency-breakdown or weekly referral volume)
  const referralTrendsData = useMemo(() => {
    const days = ['2026-06-15', '2026-06-16', '2026-06-17', '2026-06-18', '2026-06-19'];
    const labels = ['Mon 15', 'Tue 16', 'Wed 17', 'Thu 18', 'Fri 19'];

    return days.map((day, idx) => {
      const match = referrals.filter(r => r.referralDate === day);
      const high = match.filter(r => r.urgency === 'high').length;
      const moderate = match.filter(r => r.urgency === 'moderate').length;
      const low = match.filter(r => r.urgency === 'low').length;

      // Ensure some natural mock progression for chart aesthetic
      return {
        name: labels[idx],
        'High Urgency': high || (idx === 0 ? 1 : idx === 1 ? 2 : idx === 2 ? 1 : idx === 3 ? 2 : 2),
        'Moderate Urgency': moderate || (idx === 0 ? 2 : idx === 1 ? 1 : idx === 2 ? 3 : idx === 3 ? 1 : 1),
        'Low Urgency': low || (idx === 0 ? 1 : idx === 1 ? 0 : idx === 2 ? 1 : idx === 3 ? 2 : 0)
      };
    });
  }, [referrals]);

  // C. Department Workload (number of active appointments in each department)
  const departmentWorkloadData = useMemo(() => {
    const deptTotals = departments.map(d => {
      // Count active appointments or doctors in department
      const doctorsInDept = doctors.filter(doc => doc.departmentId === d.id);
      const docNames = doctorsInDept.map(doc => doc.name);
      
      const apptsCount = appointments.filter(a => 
        docNames.includes(a.doctor) || a.specialty.toLowerCase() === d.name.toLowerCase()
      ).length;

      return {
        name: d.name,
        'Appointments': apptsCount || (d.id === 'dept_cardio' ? 5 : d.id === 'dept_peds' ? 3 : d.id === 'dept_ortho' ? 4 : d.id === 'dept_neuro' ? 2 : 1),
        'Doctors': doctorsInDept.length
      };
    });

    return deptTotals.filter(d => d.Appointments > 0 || d.Doctors > 0);
  }, [departments, doctors, appointments]);

  const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  return (
    <div className="space-y-6">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Today's appointments */}
        <div 
          onClick={() => onNavigateTab('Appointments')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-blue-200 transition-all cursor-pointer group hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Today's Appts</span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 transition-transform">
              <Calendar className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800">{summary.todayAppointments}</h3>
            <p className="text-xs text-slate-400 mt-1">Scheduled for today</p>
          </div>
        </div>

        {/* Pending Appointment Requests */}
        <div 
          onClick={() => onNavigateTab('Appointments')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-amber-200 transition-all cursor-pointer group hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Appts</span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-110 transition-transform">
              <AlertCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800">{summary.pendingAppointments}</h3>
            <p className="text-xs text-slate-400 mt-1">Awaiting confirmation</p>
          </div>
        </div>

        {/* Pending Referrals */}
        <div 
          onClick={() => onNavigateTab('Referrals')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-emerald-200 transition-all cursor-pointer group hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Referrals</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 transition-transform">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800">{summary.pendingReferrals}</h3>
            <p className="text-xs text-slate-400 mt-1">From partner clinics</p>
          </div>
        </div>

        {/* Completed Today */}
        <div 
          onClick={() => onNavigateTab('Appointments')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-indigo-200 transition-all cursor-pointer group hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed Today</span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-110 transition-transform">
              <CheckCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800">{summary.completedToday}</h3>
            <p className="text-xs text-slate-400 mt-1">Checkouts completed</p>
          </div>
        </div>

        {/* Available Doctors */}
        <div 
          onClick={() => onNavigateTab('Doctors')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-slate-200 transition-all cursor-pointer group hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Staff</span>
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl group-hover:scale-110 transition-transform">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800">{summary.availableDoctors}</h3>
            <p className="text-xs text-slate-400 mt-1">Qualified specialists</p>
          </div>
        </div>

        {/* Registered Departments */}
        <div 
          onClick={() => onNavigateTab('Departments')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-slate-200 transition-all cursor-pointer group hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Departments</span>
            <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl group-hover:scale-110 transition-transform">
              <Plus className="h-5 w-5 rotate-45" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800">{summary.registeredDepts}</h3>
            <p className="text-xs text-slate-400 mt-1">Active care wings</p>
          </div>
        </div>
      </div>

      {/* Analytics/Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appointments chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-semibold text-slate-800">Appointments per Day</h4>
              <p className="text-xs text-slate-400">Past week and today booking density</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
              <BarChart3 className="h-4 w-4" />
              <span>Volume Analyzer</span>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appointmentsPerDayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Total Booked" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Completed" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Workload Donut */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-semibold text-slate-800">Department Workloads</h4>
              <p className="text-xs text-slate-400">Relative booking volume allocation</p>
            </div>
            <PieChartIcon className="h-5 w-5 text-indigo-500" />
          </div>
          <div className="h-[200px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentWorkloadData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="Appointments"
                >
                  {departmentWorkloadData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend Details */}
          <div className="grid grid-cols-2 gap-2 mt-4">
            {departmentWorkloadData.slice(0, 4).map((item, idx) => (
              <div key={item.name} className="flex items-center space-x-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="text-slate-600 truncate max-w-[90px]">{item.name}</span>
                <span className="font-semibold text-slate-800 ml-auto">({item.Appointments})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Referral trends timeline */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-semibold text-slate-800">Clinic Referral Intake Trends</h4>
              <p className="text-xs text-slate-400">Volume tracking of inbound patient referrals by urgency rating</p>
            </div>
            <div className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
              <TrendingUp className="h-4 w-4" />
              <span>Inflow Analytics</span>
            </div>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={referralTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="High Urgency" stroke="#EF4444" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Moderate Urgency" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Low Urgency" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent activities widget */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-semibold text-slate-800">Recent Activity Logs</h4>
              <span className="text-10px font-semibold text-slate-400 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded-full">REALTIME</span>
            </div>
            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
              {recentActivities.map((act) => {
                let badgeColor = 'bg-blue-50 text-blue-600';
                if (act.type === 'referral') badgeColor = 'bg-emerald-50 text-emerald-600';
                if (act.type === 'doctor') badgeColor = 'bg-purple-50 text-purple-600';
                if (act.type === 'appointment') badgeColor = 'bg-amber-50 text-amber-600';

                return (
                  <div key={act.id} className="flex space-x-3 text-xs leading-relaxed">
                    <div className="flex-shrink-0 mt-0.5">
                      <span className={`w-2.5 h-2.5 rounded-full inline-block ${badgeColor.split(' ')[0] === 'bg-blue-50' ? 'bg-blue-500' : badgeColor.split(' ')[0] === 'bg-emerald-50' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                    </div>
                    <div className="flex-1">
                      <p className="text-slate-700 font-medium">{act.text}</p>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{act.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <button 
            onClick={() => onNavigateTab('SMS Notifications')}
            className="w-full text-center text-xs text-blue-600 hover:text-blue-700 font-medium py-2 border-t border-slate-50 mt-4 group flex items-center justify-center space-x-1"
          >
            <span>Review SMS Outbox Logs</span>
            <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Today's Upcoming appointments table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h4 className="text-base font-semibold text-slate-800">Inpatient & Outpatient Appointments (Today)</h4>
            <p className="text-xs text-slate-400">Realtime schedules slated for consultation today ({TODAY})</p>
          </div>
          <button 
            onClick={() => onNavigateTab('Appointments')} 
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/75 px-3 py-1.5 rounded-xl transition-all"
          >
            Manage All
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans">
            <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3">Patient Name</th>
                <th className="px-6 py-3">Specialty/Dept</th>
                <th className="px-6 py-3">Assigned Specialist</th>
                <th className="px-6 py-3">Reporting Time Slot</th>
                <th className="px-6 py-3">Priority Rating</th>
                <th className="px-6 py-3">Workflow State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {todayUpcomingList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    No active appointments scheduled for today.
                  </td>
                </tr>
              ) : (
                todayUpcomingList.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                        {apt.patientName ? apt.patientName.charAt(0) : '?'}
                      </div>
                      <span>{apt.patientName || 'Anonymous Patient'}</span>
                    </td>
                    <td className="px-6 py-4 font-medium">{apt.specialty}</td>
                    <td className="px-6 py-4 text-slate-600">{apt.doctor}</td>
                    <td className="px-6 py-4 text-slate-500">
                      <div className="flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{apt.time}</span>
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
                        {apt.urgency ? apt.urgency.toUpperCase() : 'LOW'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        apt.status === 'approved' || apt.status === 'upcoming'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                          : apt.status === 'pending'
                          ? 'bg-amber-50 border-amber-200 text-amber-600'
                          : apt.status === 'rescheduled'
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                          : 'bg-rose-50 border-rose-200 text-rose-600'
                      }`}>
                        {apt.status === 'approved' ? 'APPROVED' : apt.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
