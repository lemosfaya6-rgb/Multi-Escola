export type Role = 'super_admin' | 'school_admin' | 'teacher' | 'guardian';

export interface User {
  id: number;
  school_id: number | null;
  name: string;
  email: string;
  role: Role;
  gender: 'M' | 'F';
}

export interface School {
  id: number;
  name: string;
  province: string;
  municipality: string;
  category: string;
  photo_url?: string;
}

export interface Class {
  id: number;
  school_id: number;
  name: string;
  grade: string;
  period: 'Manhã' | 'Tarde' | 'Noite';
  category: 'Regular' | 'EJA';
  is_unique: boolean;
}

export interface Student {
  id: number;
  school_id: number;
  class_id: number;
  name: string;
  gender: 'M' | 'F';
  status: string;
}

export interface Grade {
  id: number;
  student_id: number;
  term: 1 | 2 | 3 | 4;
  subject: string;
  value: number;
  visibility: 'Público' | 'Direção' | 'Individual';
}

export interface Message {
  id: number;
  school_id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  attachment_url?: string;
  is_admin_doc: boolean;
  created_at: string;
}
