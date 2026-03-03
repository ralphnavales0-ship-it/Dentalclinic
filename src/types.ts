export interface Patient {
  id: number;
  name: string;
  phone: string;
  email: string;
  created_at: string;
}

export interface Appointment {
  id: number;
  patient_id: number;
  patient_name: string;
  appointment_date: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes: string;
  created_at: string;
}

export interface Treatment {
  id: number;
  patient_id: number;
  procedure: string;
  treatment_date: string;
  notes: string;
  created_at: string;
}

export interface DentalLog {
  id: number;
  patient_name: string;
  dentist_name: string;
  procedure: string;
  visit_date: string;
  status: 'Completed' | 'Scheduled' | 'Cancelled';
  notes: string;
  created_at: string;
}

export type NewDentalLog = Omit<DentalLog, 'id' | 'created_at'>;
export type NewPatient = Omit<Patient, 'id' | 'created_at'>;
export type NewAppointment = Omit<Appointment, 'id' | 'created_at'>;
export type NewTreatment = Omit<Treatment, 'id' | 'created_at'>;
