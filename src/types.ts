export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  role: 'patient' | 'clinic' | 'hospital';
  profileComplete: number; // percentage, e.g. 92
  gender?: string;
  dob?: string;
}

export interface Appointment {
  id: string;
  specialty: string;
  doctor: string;
  date: string; // e.g. "2024-10-18" or "Oct 18"
  time: string; // e.g. "10:30 AM — 11:15 AM"
  location: string;
  status: 'pending' | 'approved' | 'completed' | 'cancelled' | 'rescheduled' | 'upcoming';
  patientId?: string;
  patientName?: string;
  symptoms?: string;
  urgency?: 'low' | 'moderate' | 'high';
  referralSource?: string;
  notes?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  departmentId: string;
  email: string;
  phone: string;
  availability: string; // e.g. "Mon, Wed, Fri"
  status: 'active' | 'inactive';
}

export interface Department {
  id: string;
  name: string;
  description: string;
  head: string;
  status: 'active' | 'inactive';
}

export interface Referral {
  id: string;
  patientName: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  clinicName: string;
  referralDate: string;
  urgency: 'low' | 'moderate' | 'high';
  status: 'pending' | 'accepted' | 'rejected' | 'info_requested';
  reason: string;
  symptoms: string;
  medicalNotes: string;
  assignedDeptId?: string;
  assignedDoctorId?: string;
  history?: Array<{ date: string; status: string; actor: string; comment?: string }>;
}

export interface HospitalSchedule {
  id: string;
  doctorId: string;
  doctorName: string;
  departmentId: string;
  availableDays: string[]; // e.g. ["Monday", "Wednesday"]
  startTime: string; // e.g. "09:00"
  endTime: string; // e.g. "17:00"
  maxPatients: number;
  enabled: boolean;
}

export interface SmsLog {
  id: string;
  patientName: string;
  phone: string;
  message: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'failed';
  category: 'reminder' | 'notice' | 'emergency' | 'custom';
}

export interface HospitalPatient {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  gender: string;
  dob: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalNotes: string;
  profileComplete: number;
}

export interface VitalLog {
  id: string;
  type: 'weight' | 'bloodPressure' | 'heartRate';
  systolicValue?: number; // for blood pressure
  diastolicValue?: number; // for blood pressure
  value: number; // weight or heartRate
  date: string; // formatted date, e.g. "Sept 14", "Oct 14"
}

export interface TriageSubmission {
  id: string;
  date: string;
  pregnancyStatus: string;
  hasFever: string; // "yes" or "no"
  selectedSymptoms: string[];
  painLevel: number;
  urgency: 'low' | 'moderate' | 'high';
  recommendation: string;
}

export interface ActivityLog {
  id: string;
  title: string;
  description: string;
  timestamp: string; // e.g. "2h ago", "Yesterday", "Oct 12"
  type: 'appointment' | 'triage' | 'vital' | 'auth';
}
