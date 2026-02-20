/** 统一 API 响应：code === 0 为成功 */
export interface ApiResult<T> {
  code: number;
  msg: string;
  data: T | null;
}

export interface CreateRoomData {
  room_id: string;
  player_id: string;
  is_host: boolean;
}

export interface JoinRoomData {
  player_id: string;
  room_info: {
    room_id: string;
    current_player_count: number;
    max_player_count: number;
    players: Array<{ player_id: string; player_name: string; is_ready: boolean }>;
  };
}

export interface RoomInfoData {
  room_id: string;
  current_player_count: number;
  max_player_count: number;
  host_id: string;
  players: Array<{ player_id: string; player_name: string; is_ready: boolean }>;
  room_status: string;
}

export interface ReadyData {
  player_id: string;
  is_ready: boolean;
  all_ready: boolean;
  ready_player_count: number;
  total_player_count: number;
}

export interface LeaveRoomData {
  room_id: string;
  remaining_player_count: number;
  room_status: string;
}

export interface GameStatusData {
  game_id: string;
  game_status: string;
  game_phase: string;
  current_player_id: string;
  hand_tiles: string[];
  show_tiles: unknown[];
  score: number;
  discarded_tiles: Array<{ player_id: string; tile: string; timestamp: number }>;
  remaining_count: number;
  pending_ops: Array<{ action: string; player_id: string }>;
  other_players: Array<{
    player_id: string;
    player_name: string;
    hand_count: number;
    show_tiles: unknown[];
    score: number;
  }>;
}

export interface SettlementData {
  room_id: string;
  round: number;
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

export interface HeartbeatData {
  player_id: string;
  last_active_time: number;
  online_status: 'online' | 'offline' | 'away';
}
