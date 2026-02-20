import type { TileCode } from './tile';

export type GamePhase = 'drawing' | 'discarding' | 'operation';
export type GameStatus = 'playing' | 'ended';

export interface DiscardedEntry {
  player_id: string;
  tile: TileCode;
  timestamp: number;
}

export interface PendingOp {
  action: 'win' | 'kong' | 'pong' | 'chow';
  player_id: string;
}

export interface ShowTileEntry {
  type: string;
  tiles: TileCode[];
  [key: string]: unknown;
}

export interface OtherPlayer {
  player_id: string;
  player_name: string;
  hand_count: number;
  show_tiles: ShowTileEntry[];
  score: number;
}

export interface ScoreChange {
  player_id: string;
  delta: number;
}

export interface FinalScore {
  player_id: string;
  score: number;
}

export interface SettlementPayload {
  win_player_id: string;
  win_type: 'zi_mo' | 'dian_pao';
  dian_pao_player_id: string | null;
  fan_shu: number;
  pai_xing: string;
  score_change: ScoreChange[];
  final_score: FinalScore[];
}
