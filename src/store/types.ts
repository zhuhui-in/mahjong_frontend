import type { SettlementPayload } from '../types';
export type { SettlementPayload };

export interface PlayerInRoomState {
  player_id: string;
  player_name: string;
  is_ready: boolean;
}

export interface RoomState {
  roomId: string | null;
  hostId: string | null;
  roomStatus: 'waiting' | 'playing' | 'ended' | 'dissolved' | null;
  currentPlayerCount: number;
  maxPlayerCount: number;
  players: PlayerInRoomState[];
}

export interface ShowTileEntryState {
  type: string;
  tiles: string[];
  [key: string]: unknown;
}

export interface DiscardedEntryState {
  player_id: string;
  tile: string;
  timestamp: number;
}

export interface PendingOpState {
  action: string;
  player_id: string;
}

export interface OtherPlayerState {
  player_id: string;
  player_name: string;
  hand_count: number;
  show_tiles: ShowTileEntryState[];
  score: number;
}

export interface GameState {
  gameId: string | null;
  gameStatus: 'playing' | 'ended' | null;
  gamePhase: 'drawing' | 'discarding' | 'operation' | null;
  currentPlayerId: string | null;
  drawnTile: string | null;
  handTiles: string[];
  showTiles: ShowTileEntryState[];
  score: number;
  discardedTiles: DiscardedEntryState[];
  remainingCount: number;
  pendingOps: PendingOpState[];
  otherPlayers: OtherPlayerState[];
  settlement: SettlementPayload | null;
}

export interface PlayerState {
  playerId: string | null;
  playerName: string | null;
  isHost: boolean;
  lastActiveTime: number | null;
  onlineStatus: 'online' | 'offline' | 'away' | null;
}
