import { createClient } from '@supabase/supabase-js';

// Check if Supabase environment variables are set
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_API_KEY;

let supabaseClient = null;

// Helper function to validate a Supabase URL
function isValidSupabaseUrl(string: string): boolean {
  try {
    const url = new URL(string);
    // Check if it's a valid Supabase URL format
    return url.hostname.includes('supabase') && (url.protocol === 'https:' || url.protocol === 'http:');
  } catch (_) {
    return false;
  }
}

// Validate and create Supabase client if environment variables are valid
if (!supabaseUrl || !supabaseKey) {
  // Silently skip Supabase initialization if not configured
} else if (!isValidSupabaseUrl(supabaseUrl)) {
  // Silently skip invalid URLs (they might be placeholder text)
} else {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseKey);
    console.log('Supabase client initialized successfully');
  } catch (error) {
    console.error('Error initializing Supabase client:', error);
  }
}

// Export the Supabase client
export const supabase = supabaseClient;

// Helper function to check if Supabase is configured
export function isSupabaseConfigured(): boolean {
  return !!supabase;
}