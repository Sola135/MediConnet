import { Doctor, Department, Referral, HospitalSchedule, SmsLog, HospitalPatient, Appointment } from '../types';

export const initialDepartments: Department[] = [
  {
    id: 'dept_cardio',
    name: 'Cardiology',
    description: 'Diagnosis and treatment of heart and vascular disorders.',
    head: 'Dr. Alexander Patel',
    status: 'active'
  },
  {
    id: 'dept_peds',
    name: 'Pediatrics',
    description: 'Comprehensive medical care for infants, children, and adolescents.',
    head: 'Dr. Sarah Jenkins',
    status: 'active'
  },
  {
    id: 'dept_ortho',
    name: 'Orthopedics',
    description: 'Treatment of musculoskeletal system, bones, joints, ligaments, tendons, and muscles.',
    head: 'Dr. Marcus Vance',
    status: 'active'
  },
  {
    id: 'dept_neuro',
    name: 'Neurology',
    description: 'Medical specialty dealing with disorders of the nervous system.',
    head: 'Dr. Elena Rostova',
    status: 'active'
  },
  {
    id: 'dept_gen',
    name: 'General Medicine',
    description: 'Primary healthcare and internal diagnostics of adult illnesses.',
    head: 'Dr. David Kim',
    status: 'active'
  },
  {
    id: 'dept_derm',
    name: 'Dermatology',
    description: 'Treatment of skin, hair, and nail disorders.',
    head: 'Dr. Aisha Diop',
    status: 'active'
  }
];

export const initialDoctors: Doctor[] = [
  {
    id: 'doc_patel',
    name: 'Dr. Alexander Patel',
    specialization: 'Interventional Cardiology',
    departmentId: 'dept_cardio',
    email: 'a.patel@mediconnect.com',
    phone: '+1 (555) 019-2831',
    availability: 'Mon, Wed, Fri',
    status: 'active'
  },
  {
    id: 'doc_jenkins',
    name: 'Dr. Sarah Jenkins',
    specialization: 'Pediatric Endocrinology',
    departmentId: 'dept_peds',
    email: 's.jenkins@mediconnect.com',
    phone: '+1 (555) 014-9842',
    availability: 'Tue, Wed, Thu',
    status: 'active'
  },
  {
    id: 'doc_vance',
    name: 'Dr. Marcus Vance',
    specialization: 'Orthopedic Surgery',
    departmentId: 'dept_ortho',
    email: 'm.vance@mediconnect.com',
    phone: '+1 (555) 018-4721',
    availability: 'Mon, Tue, Thu',
    status: 'active'
  },
  {
    id: 'doc_rostova',
    name: 'Dr. Elena Rostova',
    specialization: 'Clinical Neurophysiology',
    departmentId: 'dept_neuro',
    email: 'e.rostova@mediconnect.com',
    phone: '+1 (555) 012-3211',
    availability: 'Wed, Thu, Fri',
    status: 'active'
  },
  {
    id: 'doc_kim',
    name: 'Dr. David Kim',
    specialization: 'Internal Medicine',
    departmentId: 'dept_gen',
    email: 'd.kim@mediconnect.com',
    phone: '+1 (555) 011-5491',
    availability: 'Mon, Tue, Wed, Thu, Fri',
    status: 'active'
  },
  {
    id: 'doc_diop',
    name: 'Dr. Aisha Diop',
    specialization: 'Clinical Dermatology',
    departmentId: 'dept_derm',
    email: 'a.diop@mediconnect.com',
    phone: '+1 (555) 017-8821',
    availability: 'Mon, Tue, Fri',
    status: 'active'
  }
];

export const initialPatients: HospitalPatient[] = [
  {
    id: 'pat_sarah',
    fullName: 'Sarah Mitchell',
    email: 'sarah@mediconnect.com',
    phoneNumber: '+1 (555) 000-2940',
    gender: 'Female',
    dob: '1992-05-14',
    emergencyContactName: 'Robert Mitchell',
    emergencyContactPhone: '+1 (555) 000-3311',
    medicalNotes: 'Patient has mild recurring asthma and is sensitive to penicillin. Active lifestyle, exercises 3 times a week.',
    profileComplete: 92
  },
  {
    id: 'pat_james',
    fullName: 'James Carter',
    email: 'j.carter@email.com',
    phoneNumber: '+1 (555) 441-2940',
    gender: 'Male',
    dob: '1985-11-23',
    emergencyContactName: 'Linda Carter',
    emergencyContactPhone: '+1 (555) 441-3300',
    medicalNotes: 'Type 2 Diabetes mellitus managed with metformin. History of hypertension.',
    profileComplete: 85
  },
  {
    id: 'pat_emily',
    fullName: 'Emily Stone',
    email: 'emily.stone@gmail.com',
    phoneNumber: '+1 (555) 781-9988',
    gender: 'Female',
    dob: '2015-08-30',
    emergencyContactName: 'Grace Stone',
    emergencyContactPhone: '+1 (555) 781-2299',
    medicalNotes: 'Allergic to peanut butter. History of childhood eczema.',
    profileComplete: 90
  },
  {
    id: 'pat_michael',
    fullName: 'Michael Chang',
    email: 'mchang@tech-solutions.org',
    phoneNumber: '+1 (555) 602-5310',
    gender: 'Male',
    dob: '1974-02-05',
    emergencyContactName: 'Lily Chang',
    emergencyContactPhone: '+1 (555) 602-1212',
    medicalNotes: 'Chronic back pain due to herniated L4-L5 disc. Avoid high impact physio.',
    profileComplete: 80
  },
  {
    id: 'pat_isabella',
    fullName: 'Isabella Gomez',
    email: 'isabella.g@gomez-law.com',
    phoneNumber: '+1 (555) 220-4100',
    gender: 'Female',
    dob: '1999-07-19',
    emergencyContactName: 'Carlos Gomez',
    emergencyContactPhone: '+1 (555) 220-4199',
    medicalNotes: 'No known drug allergies. Active dancer, presented with chronic right ankle tendinitis.',
    profileComplete: 88
  }
];

export const initialReferrals: Referral[] = [
  {
    id: 'REF-2026-001',
    patientName: 'Jonathan Davis',
    age: 45,
    gender: 'Male',
    phone: '+1 (555) 723-1199',
    email: 'jdavis@webmail.com',
    clinicName: 'Metro Clinic Center',
    referralDate: '2026-06-18',
    urgency: 'high',
    status: 'pending',
    reason: 'Suspicion of progressive coronary insufficiency due to exerting angina.',
    symptoms: 'Chest tightness, radiating pain to left shoulder, shortness of breath on climbing single flight of stairs.',
    medicalNotes: 'Patient has a history of high cholesterol (Hyperlipidemia) and a strong family history of heart disease. Takes Atorvastatin 20mg.',
    assignedDeptId: 'dept_cardio',
    assignedDoctorId: 'doc_patel',
    history: [
      { date: '2026-06-18', status: 'pending', actor: 'Dr. Robert Chen (Metro Clinic)', comment: 'Referred for urgent specialist cardiology consult and potential angiogram.' }
    ]
  },
  {
    id: 'REF-2026-002',
    patientName: 'Amara Okafor',
    age: 8,
    gender: 'Female',
    phone: '+1 (555) 438-9524',
    email: 'mokafor@family.org',
    clinicName: 'Eastside Health Clinic',
    referralDate: '2026-06-17',
    urgency: 'moderate',
    status: 'info_requested',
    reason: 'Uncontrolled growth hormone levels and fatigue evaluation.',
    symptoms: 'Excessive thirst, rapid linear height increase over 6 months, headaches, visual fatigue.',
    medicalNotes: 'Pediatric growth metrics exceed 99th percentile. Urgently request Pediatric Endocrinologist evaluation.',
    assignedDeptId: 'dept_peds',
    assignedDoctorId: 'doc_jenkins',
    history: [
      { date: '2026-06-17', status: 'pending', actor: 'Dr. Linda Ross (Eastside Health)', comment: 'Referred to Pediatric Endocrinology.' },
      { date: '2026-06-18', status: 'info_requested', actor: 'Hospital Staff', comment: 'Please attach recent laboratory growth panels and hormone assays.' }
    ]
  },
  {
    id: 'REF-2026-003',
    patientName: 'Thomas Shelby',
    age: 52,
    gender: 'Male',
    phone: '+1 (555) 881-2291',
    email: 'tshelby@shelby-holdings.co.uk',
    clinicName: 'Sunset Family Practice',
    referralDate: '2026-06-15',
    urgency: 'low',
    status: 'accepted',
    reason: 'Persistent lumbar muscular spasm unresponsive to initial oral NSAIDs.',
    symptoms: 'Aggravated lower back stiffness particularly in the morning, intermittent tingling down left calf.',
    medicalNotes: 'Patient declined invasive injections, requested physical therapy referrals or orthopedic consultation.',
    assignedDeptId: 'dept_ortho',
    assignedDoctorId: 'doc_vance',
    history: [
      { date: '2026-06-15', status: 'pending', actor: 'Dr. Arthur Gray (Sunset Family)', comment: 'Lumbar pain assessment.' },
      { date: '2026-06-16', status: 'accepted', actor: 'Hospital Staff', comment: 'Referral accepted. Assigned to Dr. Marcus Vance in Orthopedics.' }
    ]
  },
  {
    id: 'REF-2026-004',
    patientName: 'Sophia Lin',
    age: 29,
    gender: 'Female',
    phone: '+1 (555) 901-8455',
    email: 'sophialin@gtech.io',
    clinicName: 'Metro Clinic Center',
    referralDate: '2026-06-19',
    urgency: 'high',
    status: 'pending',
    reason: 'Sudden onset focal neurological symptom (left eyelid ptosis and hemiparesthesia).',
    symptoms: 'Left-sided facial tingling, transient lightheadedness, difficulty spelling, normal blood pressure.',
    medicalNotes: 'Referred for urgent neurological diagnostics (MRI brain / Circle of Willis MR Angiography). Keep on priority list.',
    assignedDeptId: 'dept_neuro',
    assignedDoctorId: 'doc_rostova',
    history: [
      { date: '2026-06-19', status: 'pending', actor: 'Dr. Robert Chen (Metro Clinic)', comment: 'Urgent referral for high priority stroke rule-out and neuro consult.' }
    ]
  }
];

export const initialAppointments: Appointment[] = [
  {
    id: 'APT-1001',
    specialty: 'Cardiology',
    doctor: 'Dr. Alexander Patel',
    date: '2026-06-19', // Today
    time: '10:30 AM — 11:15 AM',
    location: 'Building A, Room 302',
    status: 'approved',
    patientId: 'pat_sarah',
    patientName: 'Sarah Mitchell',
    symptoms: 'Checkup on cardiovascular health and blood pressure monitoring following minor chest palpitations last week.',
    urgency: 'moderate',
    referralSource: 'Self-referred via Symptom Triage'
  },
  {
    id: 'APT-1002',
    specialty: 'Pediatrics',
    doctor: 'Dr. Sarah Jenkins',
    date: '2026-06-19', // Today
    time: '01:30 PM — 02:00 PM',
    location: 'Building B, Pediatrics Annex',
    status: 'pending',
    patientId: 'pat_emily',
    patientName: 'Emily Stone',
    symptoms: 'Persistent dry barking cough for 3 days and throat inflammation, mild evening temperature.',
    urgency: 'low',
    referralSource: 'Eastside Health Clinic (Ref-014)'
  },
  {
    id: 'APT-1003',
    specialty: 'Orthopedics',
    doctor: 'Dr. Marcus Vance',
    date: '2026-06-19', // Today
    time: '03:15 PM — 04:00 PM',
    location: 'Building C, Trauma Wing 1',
    status: 'approved',
    patientId: 'pat_michael',
    patientName: 'Michael Chang',
    symptoms: 'Subacute spinal compression assessment & follow-up MRI review of standard lumbar herniation.',
    urgency: 'moderate',
    referralSource: 'Sunset Family Practice'
  },
  {
    id: 'APT-1004',
    specialty: 'Neurology',
    doctor: 'Dr. Elena Rostova',
    date: '2026-06-20', // Tomorrow
    time: '09:00 AM — 10:00 AM',
    location: 'Building A, Neurology Lab',
    status: 'approved',
    patientId: 'pat_james',
    patientName: 'James Carter',
    symptoms: 'Peripheral neuropathy symptoms, numbness in extreme digits and periodic muscle twitches.',
    urgency: 'moderate',
    referralSource: 'Self-referred'
  },
  {
    id: 'APT-1005',
    specialty: 'Dermatology',
    doctor: 'Dr. Aisha Diop',
    date: '2026-06-18', // Yesterday
    time: '11:00 AM — 11:45 AM',
    location: 'Building C, Dermatological Clinic',
    status: 'completed',
    patientId: 'pat_isabella',
    patientName: 'Isabella Gomez',
    symptoms: 'Acute contact dermatitis flare-up across forearm and fingers, highly pruritic.',
    urgency: 'low',
    referralSource: 'Self-referred'
  },
  {
    id: 'APT-1006',
    specialty: 'General Medicine',
    doctor: 'Dr. David Kim',
    date: '2026-06-19', // Today
    time: '11:30 AM — 12:00 PM',
    location: 'Building A, OPD Area 4',
    status: 'pending',
    patientId: 'pat_isabella',
    patientName: 'Isabella Gomez',
    symptoms: 'Annual diabetic wellness exam and routine lab blood draw panels.',
    urgency: 'low',
    referralSource: 'Self-referred'
  },
  {
    id: 'APT-1007',
    specialty: 'Cardiology',
    doctor: 'Dr. Alexander Patel',
    date: '2026-06-19', // Today
    time: '04:00 PM — 04:45 PM',
    location: 'Building A, Room 302',
    status: 'rescheduled',
    patientId: 'pat_james',
    patientName: 'James Carter',
    symptoms: 'Hypertension evaluation and EKG mapping.',
    urgency: 'high',
    referralSource: 'Metro Clinic Center'
  }
];

export const initialSchedules: HospitalSchedule[] = [
  {
    id: 'SCH-001',
    doctorId: 'doc_patel',
    doctorName: 'Dr. Alexander Patel',
    departmentId: 'dept_cardio',
    availableDays: ['Monday', 'Wednesday', 'Friday'],
    startTime: '09:00',
    endTime: '17:00',
    maxPatients: 10,
    enabled: true
  },
  {
    id: 'SCH-002',
    doctorId: 'doc_jenkins',
    doctorName: 'Dr. Sarah Jenkins',
    departmentId: 'dept_peds',
    availableDays: ['Tuesday', 'Wednesday', 'Thursday'],
    startTime: '08:30',
    endTime: '16:00',
    maxPatients: 8,
    enabled: true
  },
  {
    id: 'SCH-003',
    doctorId: 'doc_vance',
    doctorName: 'Dr. Marcus Vance',
    departmentId: 'dept_ortho',
    availableDays: ['Monday', 'Tuesday', 'Thursday'],
    startTime: '10:00',
    endTime: '18:00',
    maxPatients: 12,
    enabled: true
  },
  {
    id: 'SCH-004',
    doctorId: 'doc_rostova',
    doctorName: 'Dr. Elena Rostova',
    departmentId: 'dept_neuro',
    availableDays: ['Wednesday', 'Thursday', 'Friday'],
    startTime: '09:00',
    endTime: '15:30',
    maxPatients: 6,
    enabled: true
  },
  {
    id: 'SCH-005',
    doctorId: 'doc_kim',
    doctorName: 'Dr. David Kim',
    departmentId: 'dept_gen',
    availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    startTime: '08:00',
    endTime: '17:00',
    maxPatients: 15,
    enabled: true
  }
];

export const initialSmsLogs: SmsLog[] = [
  {
    id: 'SMS-2026-001',
    patientName: 'Sarah Mitchell',
    phone: '+1 (555) 000-2940',
    message: 'Reminder: Your Cardiology appointment with Dr. Alexander Patel is scheduled for today at 10:30 AM in Bldg A, Rm 302. Details on MediConnect.',
    timestamp: '2026-06-19 08:00 AM',
    status: 'delivered',
    category: 'reminder'
  },
  {
    id: 'SMS-2026-002',
    patientName: 'James Carter',
    phone: '+1 (555) 441-2940',
    message: 'Your Cardiology appointment has been rescheduled to today at 4:00 PM due to diagnostic machine alignments. Thank you for your cooperation.',
    timestamp: '2026-06-19 09:12 AM',
    status: 'delivered',
    category: 'notice'
  },
  {
    id: 'SMS-2026-003',
    patientName: 'Emily Stone',
    phone: '+1 (555) 781-9988',
    message: 'ALERT: Urgent weather alert for Pediatric clinics. Shifted appointments can be reviewed on your portal or dial 1-800-HEAL.',
    timestamp: '2026-06-15 02:00 PM',
    status: 'delivered',
    category: 'emergency'
  },
  {
    id: 'SMS-2026-004',
    patientName: 'Michael Chang',
    phone: '+1 (555) 602-5310',
    message: 'Your referral status for Orthopedics has been accepted. We have booked Dr. Vance today at 3:15 PM.',
    timestamp: '2026-06-16 10:00 AM',
    status: 'delivered',
    category: 'notice'
  }
];

export const initialNotificationFeed = [
  { id: 'feed_1', text: 'New critical cardiological Referral REF-2026-001 received from Metro Clinic.', time: '1 hour ago', type: 'referral' },
  { id: 'feed_2', text: 'Appointment approved: Emily Mitchell (Pediatrics) for tomorrow.', time: '2 hours ago', type: 'appointment' },
  { id: 'feed_3', text: 'Clinic coordination: Dr. Alexander Patel accepted rescheduled slot.', time: '3 hours ago', type: 'doctor' },
  { id: 'feed_4', text: 'Referral REF-2026-003 successfully printed and status logged as accepted.', time: 'Yesterday', type: 'referral' },
  { id: 'feed_5', text: 'Patient directory updated: Medical allergy warning flags enabled for Penicillin.', time: '2 days ago', type: 'system' }
];
