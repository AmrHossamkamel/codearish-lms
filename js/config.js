/**
 * CodeArish — Platform & Supabase Configuration
 * كلية الحاسبات والمعلومات - جامعة العريش
 */
window.APP_CONFIG = {
  platformName: 'أكاديمية كود عريش',
  platformEnglish: 'CodeArish',
  university: 'كلية الحاسبات والمعلومات — جامعة العريش',
  supabaseUrl: 'https://nqvnocxyctntevfxycuv.supabase.co',
  supabasePublishableKey: 'sb_publishable_GIkzlzSaPQyAILJ6iilscQ_PvBWiKWP',
};

/**
 * Initialize and return the singleton Supabase client if SDK is loaded.
 */
window.getSupabaseClient = function getSupabaseClient() {
  if (window._supabaseClient) return window._supabaseClient;
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    window._supabaseClient = window.supabase.createClient(
      window.APP_CONFIG.supabaseUrl,
      window.APP_CONFIG.supabasePublishableKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    );
    return window._supabaseClient;
  }
  return null;
};
