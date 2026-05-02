import { apiRequest } from '../../lib/api'

/**
 * 게임 액션을 백엔드에 전송.
 *
 * @param {object} params
 * @param {string} params.roomId
 * @param {object} params.action - 게임별 액션 페이로드 (e.g. { type: 'increment' })
 * @returns {Promise<{ok, error?, data?: { state, version, finished, scores? }}>}
 */
export async function sendAction({ roomId, action }) {
  return apiRequest('/api/games/action', {
    method: 'POST',
    body: { room_id: roomId, action },
  })
}
