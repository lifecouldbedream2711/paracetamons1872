import { Specialty, Doctor, Service, DoctorShift, Appointment } from '../types';

export const specialties: Specialty[] = [
  {
    id: 'spec-1',
    name: 'Cardiology',
    description: 'Heart and cardiovascular system care'
  },
  {
    id: 'spec-2',
    name: 'Dermatology',
    description: 'Skin, hair, and nail conditions'
  },
  {
    id: 'spec-3',
    name: 'Pediatrics',
    description: 'Medical care for infants, children, and adolescents'
  },
  {
    id: 'spec-4',
    name: 'Orthopedics',
    description: 'Musculoskeletal system treatment'
  },
  {
    id: 'spec-5',
    name: 'Neurology',
    description: 'Nervous system disorders'
  },
  {
    id: 'spec-6',
    name: 'General Practice',
    description: 'General medical care for all ages'
  }
];

export const doctors: Doctor[] = [
  {
    id: 'doc-1',
    full_name: 'Dr. Sarah Johnson',
    email: 'sarah.johnson@clinic.com',
    phone: '555-0101',
    role: 'DOCTOR',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    profile: {
      user_id: 'doc-1',
      specialty_id: 'spec-1',
      license_no: 'MD-12345',
      bio: 'Experienced cardiologist with over 15 years of practice. Specializes in preventive cardiology and heart disease management.'
    },
    specialty: specialties[0]
  },
  {
    id: 'doc-2',
    full_name: 'Dr. Michael Chen',
    email: 'michael.chen@clinic.com',
    phone: '555-0102',
    role: 'DOCTOR',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    profile: {
      user_id: 'doc-2',
      specialty_id: 'spec-2',
      license_no: 'MD-23456',
      bio: 'Board-certified dermatologist specializing in cosmetic and medical dermatology.'
    },
    specialty: specialties[1]
  },
  {
    id: 'doc-3',
    full_name: 'Dr. Emily Rodriguez',
    email: 'emily.rodriguez@clinic.com',
    phone: '555-0103',
    role: 'DOCTOR',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    profile: {
      user_id: 'doc-3',
      specialty_id: 'spec-3',
      license_no: 'MD-34567',
      bio: 'Pediatrician dedicated to providing comprehensive care for children from newborns to adolescents.'
    },
    specialty: specialties[2]
  },
  {
    id: 'doc-4',
    full_name: 'Dr. James Wilson',
    email: 'james.wilson@clinic.com',
    phone: '555-0104',
    role: 'DOCTOR',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    profile: {
      user_id: 'doc-4',
      specialty_id: 'spec-4',
      license_no: 'MD-45678',
      bio: 'Orthopedic surgeon with expertise in sports medicine and joint replacement.'
    },
    specialty: specialties[3]
  },
  {
    id: 'doc-5',
    full_name: 'Dr. Lisa Anderson',
    email: 'lisa.anderson@clinic.com',
    phone: '555-0105',
    role: 'DOCTOR',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    profile: {
      user_id: 'doc-5',
      specialty_id: 'spec-5',
      license_no: 'MD-56789',
      bio: 'Neurologist specializing in headache disorders and epilepsy treatment.'
    },
    specialty: specialties[4]
  },
  {
    id: 'doc-6',
    full_name: 'Dr. Robert Brown',
    email: 'robert.brown@clinic.com',
    phone: '555-0106',
    role: 'DOCTOR',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    profile: {
      user_id: 'doc-6',
      specialty_id: 'spec-6',
      license_no: 'MD-67890',
      bio: 'General practitioner providing comprehensive primary care services.'
    },
    specialty: specialties[5]
  }
];

export const services: Service[] = [
  {
    id: 'srv-1',
    specialty_id: 'spec-1',
    name: 'Cardiac Consultation',
    price: 150.00,
    duration_min: 45,
    description: 'Comprehensive cardiac evaluation and consultation',
    is_active: true,
    specialty: specialties[0]
  },
  {
    id: 'srv-2',
    specialty_id: 'spec-1',
    name: 'ECG Test',
    price: 75.00,
    duration_min: 30,
    description: 'Electrocardiogram test to measure heart electrical activity',
    is_active: true,
    specialty: specialties[0]
  },
  {
    id: 'srv-3',
    specialty_id: 'spec-2',
    name: 'Skin Consultation',
    price: 120.00,
    duration_min: 30,
    description: 'General dermatology consultation',
    is_active: true,
    specialty: specialties[1]
  },
  {
    id: 'srv-4',
    specialty_id: 'spec-2',
    name: 'Acne Treatment',
    price: 100.00,
    duration_min: 30,
    description: 'Treatment for acne and related skin conditions',
    is_active: true,
    specialty: specialties[1]
  },
  {
    id: 'srv-5',
    specialty_id: 'spec-3',
    name: 'Pediatric Checkup',
    price: 90.00,
    duration_min: 30,
    description: 'Routine health checkup for children',
    is_active: true,
    specialty: specialties[2]
  },
  {
    id: 'srv-6',
    specialty_id: 'spec-3',
    name: 'Vaccination',
    price: 50.00,
    duration_min: 15,
    description: 'Childhood vaccination services',
    is_active: true,
    specialty: specialties[2]
  },
  {
    id: 'srv-7',
    specialty_id: 'spec-4',
    name: 'Orthopedic Consultation',
    price: 140.00,
    duration_min: 45,
    description: 'Consultation for bone and joint issues',
    is_active: true,
    specialty: specialties[3]
  },
  {
    id: 'srv-8',
    specialty_id: 'spec-5',
    name: 'Neurology Consultation',
    price: 160.00,
    duration_min: 45,
    description: 'Neurological examination and consultation',
    is_active: true,
    specialty: specialties[4]
  },
  {
    id: 'srv-9',
    specialty_id: 'spec-6',
    name: 'General Checkup',
    price: 80.00,
    duration_min: 30,
    description: 'Comprehensive general health checkup',
    is_active: true,
    specialty: specialties[5]
  },
  {
    id: 'srv-10',
    specialty_id: 'spec-6',
    name: 'Health Screening',
    price: 100.00,
    duration_min: 45,
    description: 'Complete health screening package',
    is_active: true,
    specialty: specialties[5]
  }
];

// Generate shifts for the next 14 days
export const generateDoctorShifts = (): DoctorShift[] => {
  const shifts: DoctorShift[] = [];
  const today = new Date();
  
  doctors.forEach((doctor, doctorIndex) => {
    // Each doctor works 3-4 days per week
    for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
      // Skip some days to make it realistic
      if (dayOffset % 3 === doctorIndex % 3) continue;
      
      const shiftDate = new Date(today);
      shiftDate.setDate(today.getDate() + dayOffset);
      const dateStr = shiftDate.toISOString().split('T')[0];
      
      // Morning shift
      shifts.push({
        id: `shift-${doctor.id}-${dayOffset}-am`,
        doctor_id: doctor.id,
        shift_date: dateStr,
        start_time: '08:00:00',
        end_time: '12:00:00',
        slot_min: 30,
        max_patients: 1,
        note: 'Morning shift',
        status: 'OPEN'
      });
      
      // Afternoon shift (not every day)
      if (dayOffset % 2 === 0) {
        shifts.push({
          id: `shift-${doctor.id}-${dayOffset}-pm`,
          doctor_id: doctor.id,
          shift_date: dateStr,
          start_time: '14:00:00',
          end_time: '18:00:00',
          slot_min: 30,
          max_patients: 1,
          note: 'Afternoon shift',
          status: 'OPEN'
        });
      }
    }
  });
  
  return shifts;
};

export const mockAppointments: Appointment[] = [
  {
    id: 'apt-1',
    patient_id: 'patient-1',
    doctor_id: 'doc-1',
    service_id: 'srv-1',
    start_at: '2026-02-10T09:00:00Z',
    end_at: '2026-02-10T09:45:00Z',
    status: 'APPROVED',
    reason: 'Routine cardiac checkup',
    created_at: '2026-02-04T10:00:00Z',
    doctor: doctors[0],
    service: services[0]
  },
  {
    id: 'apt-2',
    patient_id: 'patient-1',
    doctor_id: 'doc-3',
    service_id: 'srv-5',
    start_at: '2026-01-28T14:30:00Z',
    end_at: '2026-01-28T15:00:00Z',
    status: 'DONE',
    reason: 'Child vaccination',
    created_at: '2026-01-20T10:00:00Z',
    doctor: doctors[2],
    service: services[4]
  },
  {
    id: 'apt-3',
    patient_id: 'patient-1',
    doctor_id: 'doc-6',
    service_id: 'srv-9',
    start_at: '2026-01-15T10:00:00Z',
    end_at: '2026-01-15T10:30:00Z',
    status: 'DONE',
    reason: 'Annual health checkup',
    created_at: '2026-01-10T10:00:00Z',
    doctor: doctors[5],
    service: services[8]
  }
];

// Mock patients for admin/doctor view
export const mockPatients = [
  {
    id: 'patient-1',
    full_name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '555-1234',
    role: 'PATIENT' as const,
    is_active: true,
    created_at: '2026-01-01T00:00:00Z'
  },
  {
    id: 'patient-2',
    full_name: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '555-5678',
    role: 'PATIENT' as const,
    is_active: true,
    created_at: '2026-01-05T00:00:00Z'
  },
  {
    id: 'patient-3',
    full_name: 'Robert Johnson',
    email: 'robert.j@example.com',
    phone: '555-9012',
    role: 'PATIENT' as const,
    is_active: true,
    created_at: '2026-01-10T00:00:00Z'
  }
];