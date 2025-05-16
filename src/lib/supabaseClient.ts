import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wmgceiimbyaeblspwuwd.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey); 