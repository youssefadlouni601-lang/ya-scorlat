import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://oetgarrzrxskolnwlvhvh.supabase.co';
const supabaseKey = 'sb_publishable_uT4bVEphweomLTt_qxCDKg_SbD4Rr3i';

export const supabase = createClient(supabaseUrl, supabaseKey);