import { createClient } from '@supabase/supabase-js';
import { Student } from '@/types/university';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const updateStudentProfile = async (studentId: string, updates: Partial<Student>) => {
  const { data, error } = await supabase
    .from('students')
    .update(updates)
    .eq('id', studentId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getCampuses = async () => {
  const { data, error } = await supabase
    .from('campuses')
    .select('*');

  if (error) throw error;
  return data;
};
