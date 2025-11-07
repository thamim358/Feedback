import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not found. Please create .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
}

export const supabase = createClient(supabaseUrl || 'https://yavokpcfzkhnjrrsvtbk.supabase.co', supabaseAnonKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlhdm9rcGNmemtobmpycnN2dGJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI0OTg4NDEsImV4cCI6MjA3ODA3NDg0MX0.OeI5glzvUrHpZZWkS2PnqsNpWLghCGoANRXcENq_GUQ');

// Helper functions for database operations

export const validateRestaurant = async (restaurantNumber) => {
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('number', restaurantNumber)
    .eq('is_active', true)
    .single();

  if (error) {
    console.error('Error validating restaurant:', error);
    return null;
  }

  return data;
};

export const getActiveSurvey = async (brandId) => {
  const { data, error } = await supabase
    .from('surveys')
    .select(`
      *,
      survey_pages (
        id,
        idx,
        content
      )
    `)
    .eq('brand_id', brandId)
    .eq('is_active', true)
    .order('version', { ascending: false })
    .limit(1)
    .single();

  if (error) {
    console.error('Error fetching survey:', error);
    return null;
  }

  // Sort pages by index
  if (data && data.survey_pages) {
    data.survey_pages.sort((a, b) => a.idx - b.idx);
  }

  return data;
};

export const createResponse = async (surveyId, restaurantId, receipt, language) => {
  const { data, error } = await supabase
    .from('responses')
    .insert({
      survey_id: surveyId,
      restaurant_id: restaurantId,
      receipt,
      language,
      started_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating response:', error);
    return null;
  }

  return data;
};

export const saveAnswer = async (responseId, questionId, value) => {
  const { data, error } = await supabase
    .from('answers')
    .insert({
      response_id: responseId,
      qid: questionId,
      value: typeof value === 'object' ? value : { answer: value },
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving answer:', error);
    return null;
  }

  return data;
};

export const finishResponse = async (responseId, validationCodeHash) => {
  const { data, error } = await supabase
    .from('responses')
    .update({
      finished_at: new Date().toISOString(),
      validation_code_hash: validationCodeHash,
    })
    .eq('id', responseId)
    .select()
    .single();

  if (error) {
    console.error('Error finishing response:', error);
    return null;
  }

  return data;
};

export const generateValidationCode = async (responseId) => {
  // Generate 8-character alphanumeric code
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding ambiguous chars
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  // Create hash (in production, use proper cryptographic hash)
  const codeHash = btoa(code);

  const { data, error } = await supabase
    .from('validation_codes')
    .insert({
      code,
      code_hash: codeHash,
      response_id: responseId,
      expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 days
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating validation code:', error);
    return null;
  }

  return { code, data };
};
