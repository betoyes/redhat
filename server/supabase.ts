import { createClient } from '@supabase/supabase-js';

// Check if Supabase environment variables are set
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_API_KEY;

let supabaseClient = null;

// Helper function to validate a URL
function isValidUrl(string: string): boolean {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

// Validate and create Supabase client if environment variables are valid
if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase environment variables are not set. Data will be stored in memory.');
} else if (!isValidUrl(supabaseUrl)) {
  console.error('Invalid Supabase URL provided. Data will be stored in memory.');
} else {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseKey);
    console.log('Supabase client initialized successfully');
  } catch (error) {
    console.error('Error initializing Supabase client:', error);
    console.warn('Falling back to memory storage');
  }
}

// Export the Supabase client
export const supabase = supabaseClient;

// Helper function to check if Supabase is configured
export function isSupabaseConfigured(): boolean {
  return !!supabase;
}