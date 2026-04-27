import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // 개발 중 .env 누락을 빨리 알아채기 위함
  // eslint-disable-next-line no-console
  console.error(
    '[supabase] VITE_SUPABASE_URL 또는 VITE_SUPABASE_ANON_KEY가 설정되지 않았습니다. .env 파일을 확인하세요.'
  )
}

/**
 * Supabase 클라이언트 (anon key).
 * 클라이언트에서 사용. RLS로 보호됨.
 *
 * 사용:
 *   import { supabase } from '@/lib/supabase'
 *   const { data, error } = await supabase.from('rooms').select('*')
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
