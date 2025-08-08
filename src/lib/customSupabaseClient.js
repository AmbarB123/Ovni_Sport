import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nvabfuuvospombywvenc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im52YWJmdXV2b3Nwb21ieXd2ZW5jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI1Mzg1NTAsImV4cCI6MjA2ODExNDU1MH0.4vEMFLf6ej5PSUAx7tVLUQq8pqFl89BHT6iBDZXZs0c';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);