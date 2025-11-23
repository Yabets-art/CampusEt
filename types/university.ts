export interface Student {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profile_image?: string;
  campus_id: string;
  section?: string;
  bio?: string;
  interests?: string[];
  created_at: string;
  updated_at: string;
}

export interface Campus {
  id: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  student_count: number;
  faculties: number;
  description?: string;
  created_at: string;
  updated_at: string;
}
