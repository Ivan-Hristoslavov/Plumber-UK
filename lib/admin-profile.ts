import { createClient } from '@/lib/supabase/server';

export interface AdminProfile {
  id: string;
  name: string;
  business_email: string;
  phone: string;
  company_name: string;
  company_address: string;
  about: string;
  years_of_experience: string;
  specializations: string;
  certifications: string;
  response_time: string;
  gas_safe_number: string;
  insurance_provider: string;
  gas_safe_registered?: boolean;
  fully_insured?: boolean;
  terms_and_conditions?: string;
  privacy_policy?: string;
  created_at: string;
  updated_at: string;
}

export async function getAdminProfile(): Promise<AdminProfile | null> {
  try {
    const supabase = createClient();
    
    const { data: profile, error } = await supabase
      .from('admin_profile')
      .select('*')
      .single();

    if (error) {
      console.error('Error fetching admin profile:', error);
      return null;
    }

    if (!profile) return null;

    // This feeds public pages, and anything handed to a client component is
    // written into the page source. Login and bank details never leave here;
    // the admin panel reads them through /api/admin/profile.
    const { password, email, bank_name, account_number, sort_code, ...publicProfile } = profile;

    return publicProfile as AdminProfile;
  } catch (error) {
    console.error('Error in getAdminProfile:', error);
    return null;
  }
} 