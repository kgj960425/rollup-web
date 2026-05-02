import { supabase } from './supabase'

/**
 * 백엔드 API 호출 헬퍼.
 *
 * - 자동으로 Supabase access_token을 Authorization 헤더에 첨부
 * - JSON body 자동 직렬화
 * - 응답을 { ok, data, error } 형태로 정규화
 *
 * 사용:
 *   const result = await apiRequest('/api/games/start', {
 *     method: 'POST',
 *     body: { room_id: '...' },
 *   })
 *   if (!result.ok) { ... }
 *
 * 환경:
 *   VITE_API_BASE_URL (예: http://localhost:8000)
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, ...rest } = options

  // 현재 세션의 access_token 추출
  let token = null
  try {
    const { data } = await supabase.auth.getSession()
    token = data?.session?.access_token ?? null
  } catch (err) {
    console.warn('[api] getSession 실패:', err)
  }

  const finalHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  }
  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: body ? JSON.stringify(body) : undefined,
      ...rest,
    })
  } catch (err) {
    // 네트워크 에러
    return {
      ok: false,
      error: '서버에 연결할 수 없습니다 (백엔드 실행 확인)',
    }
  }

  // 응답 본문 파싱 (실패해도 throw 안 함)
  let data = null
  try {
    const text = await response.text()
    if (text) data = JSON.parse(text)
  } catch {
    // JSON 아닐 수 있음 (빈 응답 등)
  }

  if (!response.ok) {
    const detail =
      data?.detail || data?.error || `요청 실패 (HTTP ${response.status})`
    return { ok: false, error: detail, status: response.status }
  }

  return { ok: true, data }
}
