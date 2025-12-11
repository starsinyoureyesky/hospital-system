export enum AgentType {
  DISPATCHER = 'Dispatcher',
  PATIENT_MANAGEMENT = 'Manajemen_Pasien',
  APPOINTMENT_SCHEDULER = 'Penjadwal_Janji_Temu',
  MEDICAL_RECORDS = 'Rekam_Medis',
  ADMIN_BILLING = 'Administratif_Penagihan',
  CLARIFICATION = 'Klarifikasi_Diperlukan'
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  agent?: AgentType; // The agent that handled this message
  timestamp: Date;
}

export interface AgentConfig {
  id: AgentType;
  name: string;
  description: string;
  icon: string; // Lucide icon name
  color: string;
}

export const AGENTS: Record<string, AgentConfig> = {
  [AgentType.PATIENT_MANAGEMENT]: {
    id: AgentType.PATIENT_MANAGEMENT,
    name: 'Manajemen Pasien',
    description: 'Pendaftaran & Data Demografis',
    icon: 'UserPlus',
    color: 'bg-green-500'
  },
  [AgentType.APPOINTMENT_SCHEDULER]: {
    id: AgentType.APPOINTMENT_SCHEDULER,
    name: 'Penjadwal Janji Temu',
    description: 'Booking & Reschedule',
    icon: 'CalendarClock',
    color: 'bg-purple-500'
  },
  [AgentType.MEDICAL_RECORDS]: {
    id: AgentType.MEDICAL_RECORDS,
    name: 'Rekam Medis (AI)',
    description: 'Analisis Lab & Laporan Medis',
    icon: 'Activity',
    color: 'bg-red-500'
  },
  [AgentType.ADMIN_BILLING]: {
    id: AgentType.ADMIN_BILLING,
    name: 'Admin & Penagihan',
    description: 'Keuangan & Asuransi',
    icon: 'Receipt',
    color: 'bg-orange-500'
  },
  [AgentType.CLARIFICATION]: {
    id: AgentType.CLARIFICATION,
    name: 'Sistem Pusat',
    description: 'Membutuhkan Informasi Tambahan',
    icon: 'HelpCircle',
    color: 'bg-gray-500'
  }
};