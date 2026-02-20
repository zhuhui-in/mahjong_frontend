export type RoomStatus = 'waiting' | 'playing' | 'ended' | 'dissolved';

export interface PlayerInRoom {
  player_id: string;
  player_name: string;
  is_ready: boolean;
}

export interface RoomInfo {
  room_id: string;
  current_player_count: number;
  max_player_count: number;
  host_id?: string;
  players: PlayerInRoom[];
  room_status: RoomStatus;
}
