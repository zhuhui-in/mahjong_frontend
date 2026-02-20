import { reactive } from 'vue';
import type {
  GameState,
  SettlementPayload,
  ShowTileEntryState,
  DiscardedEntryState,
  PendingOpState,
  OtherPlayerState,
} from './types';

export type GameStateInstance = GameState & {
  setGameStatus: (payload: Record<string, unknown>) => void;
  setSettlement: (payload: SettlementPayload) => void;
  reset: () => void;
};

export function createGameState(): GameStateInstance {
  const state = reactive<GameState>({
    gameId: null,
    gameStatus: null,
    gamePhase: null,
    currentPlayerId: null,
    drawnTile: null,
    handTiles: [],
    showTiles: [],
    score: 0,
    discardedTiles: [],
    remainingCount: 0,
    pendingOps: [],
    otherPlayers: [],
    settlement: null,
  }) as GameStateInstance;

  state.setGameStatus = function (payload) {
    if (typeof payload.game_id === 'string') state.gameId = payload.game_id;
    if (typeof payload.game_status === 'string') {
      state.gameStatus = payload.game_status as GameState['gameStatus'];
    }
    if (typeof payload.game_phase === 'string') {
      state.gamePhase = payload.game_phase as GameState['gamePhase'];
      if (payload.game_phase !== 'discarding') {
        state.drawnTile = null;
      }
    }
    if (typeof payload.current_player_id === 'string') {
      state.currentPlayerId = payload.current_player_id;
    }
    if (Array.isArray(payload.hand_tiles)) {
      state.handTiles = payload.hand_tiles as string[];
    }
    if (Array.isArray(payload.show_tiles)) {
      state.showTiles = payload.show_tiles as ShowTileEntryState[];
    }
    if (typeof payload.score === 'number') state.score = payload.score;
    if (Array.isArray(payload.discarded_tiles)) {
      state.discardedTiles = payload.discarded_tiles as DiscardedEntryState[];
    }
    if (typeof payload.remaining_count === 'number') {
      state.remainingCount = payload.remaining_count;
    }
    if (Array.isArray(payload.pending_ops)) {
      state.pendingOps = payload.pending_ops as PendingOpState[];
    }
    if (Array.isArray(payload.other_players)) {
      state.otherPlayers = payload.other_players as OtherPlayerState[];
    }
  };

  state.setSettlement = function (payload) {
    state.settlement = payload;
  };

  state.reset = function () {
    state.gameId = null;
    state.gameStatus = null;
    state.gamePhase = null;
    state.currentPlayerId = null;
    state.drawnTile = null;
    state.handTiles = [];
    state.showTiles = [];
    state.score = 0;
    state.discardedTiles = [];
    state.remainingCount = 0;
    state.pendingOps = [];
    state.otherPlayers = [];
    state.settlement = null;
  };

  return state;
}
