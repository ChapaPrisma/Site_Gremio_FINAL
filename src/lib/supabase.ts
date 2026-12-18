import { createClient } from '@supabase/supabase-js';

// Chave publicável: feita para ficar no app. O que ela pode ler é decidido pelo RLS no banco.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Faltam EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (veja o .env.local).',
  );
}

// Sem login por enquanto, então não há sessão para guardar. Quando o login entrar, a sessão
// precisa de armazenamento por plataforma (localStorage na web, expo-sqlite no celular).
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
