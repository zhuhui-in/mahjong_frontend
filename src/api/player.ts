import { apiClient } from './client';
import type { ApiResult, HeartbeatData } from './types';

export function heartbeat(
  roomId: string,
  playerId: string
): Promise<ApiResult<HeartbeatData>> {
  return apiClient.post<HeartbeatData>('/api/player/heartbeat', {
    room_id: roomId,
    player_id: playerId,
  });
}
