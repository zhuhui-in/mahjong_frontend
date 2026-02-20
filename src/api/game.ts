import { apiClient } from './client';
import type { ApiResult, GameStatusData, SettlementData } from './types';

export interface StartGameData {
  room_id: string;
  game_status: string;
  first_player_id: string;
  deal_result: Record<string, number>;
  deck_remaining: number;
}

export interface DrawData {
  drawn_tile: string | null;
  phase: string;
  current_player_id?: string;
  msg?: string;
}

export interface DiscardData {
  phase: string;
  next_player_id?: string;
  discarded: string;
  pending_ops?: Array<{ action: string; player_id: string }>;
}

export interface ChowData {
  action: string;
  tiles: string[];
  current_player_id: string;
}

export interface PongData {
  action: string;
  tile: string;
  current_player_id: string;
}

export interface KongData {
  action: string;
  tile: string;
  kong_type: string;
  drawn_tile: string | null;
  current_player_id: string;
}

export interface WinData {
  win: boolean;
  win_player_id: string;
  win_type: string;
  dian_pao_player_id: string | null;
  settlement: {
    win_player_id: string;
    win_type: string;
    dian_pao_player_id: string | null;
    fan_shu: number;
    pai_xing: string;
    score_change: Array<{ player_id: string; delta: number }>;
    final_score: Array<{ player_id: string; score: number }>;
  };
}

export interface PassData {
  action: string;
  op_type: string;
  player_id: string;
}

export interface ResetGameData {
  room_id: string;
  next_round: number;
  room_status: string;
  players: Array<{ player_id: string; is_ready: boolean }>;
}

export function startGame(
  roomId: string,
  playerId: string
): Promise<ApiResult<StartGameData>> {
  return apiClient.post<StartGameData>('/api/game/start', {
    room_id: roomId,
    player_id: playerId,
  });
}

export function getGameStatus(
  gameId: string,
  playerId: string
): Promise<ApiResult<GameStatusData>> {
  return apiClient.get<GameStatusData>(`/api/game/status/${gameId}`, {
    player_id: playerId,
  });
}

export function draw(roomId: string, playerId: string): Promise<ApiResult<DrawData>> {
  return apiClient.post<DrawData>('/api/game/draw', {
    room_id: roomId,
    player_id: playerId,
  });
}

export function discard(
  roomId: string,
  playerId: string,
  tile: string
): Promise<ApiResult<DiscardData>> {
  return apiClient.post<DiscardData>('/api/game/discard', {
    room_id: roomId,
    player_id: playerId,
    tile,
  });
}

export function chow(
  roomId: string,
  playerId: string,
  targetTile: string,
  combineTiles: [string, string]
): Promise<ApiResult<ChowData>> {
  return apiClient.post<ChowData>('/api/game/chow', {
    room_id: roomId,
    player_id: playerId,
    target_tile: targetTile,
    combine_tiles: combineTiles,
  });
}

export function pong(
  roomId: string,
  playerId: string,
  targetTile?: string
): Promise<ApiResult<PongData>> {
  return apiClient.post<PongData>('/api/game/pong', {
    room_id: roomId,
    player_id: playerId,
    ...(targetTile !== undefined ? { target_tile: targetTile } : {}),
  });
}

export function kong(
  roomId: string,
  playerId: string,
  kongType: 'ming' | 'bu' | 'an',
  targetTile: string
): Promise<ApiResult<KongData>> {
  return apiClient.post<KongData>('/api/game/kong', {
    room_id: roomId,
    player_id: playerId,
    kong_type: kongType,
    target_tile: targetTile,
  });
}

export function win(
  roomId: string,
  playerId: string,
  ziMo?: boolean
): Promise<ApiResult<WinData>> {
  return apiClient.post<WinData>('/api/game/win', {
    room_id: roomId,
    player_id: playerId,
    ...(ziMo !== undefined ? { zi_mo: ziMo } : {}),
  });
}

export function pass(
  roomId: string,
  playerId: string,
  opType: 'win' | 'kong' | 'pong' | 'chow'
): Promise<ApiResult<PassData>> {
  return apiClient.post<PassData>('/api/game/pass', {
    room_id: roomId,
    player_id: playerId,
    op_type: opType,
  });
}

export function getSettlement(gameId: string): Promise<ApiResult<SettlementData>> {
  return apiClient.get<SettlementData>(`/api/game/settlement/${gameId}`);
}

export function resetGame(
  roomId: string,
  playerId: string
): Promise<ApiResult<ResetGameData>> {
  return apiClient.post<ResetGameData>('/api/game/reset', {
    room_id: roomId,
    player_id: playerId,
  });
}
