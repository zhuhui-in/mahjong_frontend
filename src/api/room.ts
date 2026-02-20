import { apiClient } from './client';
import type {
  ApiResult,
  CreateRoomData,
  JoinRoomData,
  RoomInfoData,
  ReadyData,
  LeaveRoomData,
} from './types';

export function createRoom(playerName: string): Promise<ApiResult<CreateRoomData>> {
  return apiClient.post<CreateRoomData>('/api/room/create', { player_name: playerName });
}

export function joinRoom(
  roomId: string,
  playerName: string
): Promise<ApiResult<JoinRoomData>> {
  return apiClient.post<JoinRoomData>('/api/room/join', {
    room_id: roomId,
    player_name: playerName,
  });
}

export function getRoomInfo(roomId: string): Promise<ApiResult<RoomInfoData>> {
  return apiClient.get<RoomInfoData>(`/api/room/info/${roomId}`);
}

export function ready(roomId: string, playerId: string): Promise<ApiResult<ReadyData>> {
  return apiClient.post<ReadyData>('/api/room/ready', {
    room_id: roomId,
    player_id: playerId,
  });
}

export function leaveRoom(
  roomId: string,
  playerId: string
): Promise<ApiResult<LeaveRoomData>> {
  return apiClient.post<LeaveRoomData>('/api/room/leave', {
    room_id: roomId,
    player_id: playerId,
  });
}
