import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lehqvabfjkgbjbetndhs.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxlaHF2YWJmamtnYmpiZXRuZGhzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQxMzgxNTQsImV4cCI6MjA1OTcxNDE1NH0.uU8KQMyr1_4oifPFudavPKNcerNPATOB9krh04oVmy4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
