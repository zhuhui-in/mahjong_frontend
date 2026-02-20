import { describe, it, expect, beforeEach } from 'vitest';
import { createGameState } from '@/store/game';
import type { SettlementPayload } from '@/store/types';

const SAMPLE_STATUS: Record<string, unknown> = {
  game_id: 'rm_abc',
  game_status: 'playing',
  game_phase: 'discarding',
  current_player_id: 'pl_1',
  hand_tiles: ['1m', '2m', '3m'],
  show_tiles: [],
  score: 120,
  discarded_tiles: [{ player_id: 'pl_2', tile: '5s', timestamp: 1740000000 }],
  remaining_count: 72,
  pending_ops: [{ action: 'pong', player_id: 'pl_3' }],
  other_players: [
    { player_id: 'pl_2', player_name: 'Bob', hand_count: 13, show_tiles: [], score: 80 },
  ],
};

const SAMPLE_SETTLEMENT: SettlementPayload = {
  win_player_id: 'pl_1',
  win_type: 'zi_mo',
  dian_pao_player_id: null,
  fan_shu: 2,
  pai_xing: 'ping_hu',
  score_change: [
    { player_id: 'pl_1', delta: 12 },
    { player_id: 'pl_2', delta: -4 },
  ],
  final_score: [
    { player_id: 'pl_1', score: 112 },
    { player_id: 'pl_2', score: 96 },
  ],
};

describe('store/game', () => {
  let game: ReturnType<typeof createGameState>;

  beforeEach(() => {
    game = createGameState();
  });

  describe('setGameStatus', () => {
    it('maps snake_case API fields to camelCase store fields', () => {
      game.setGameStatus(SAMPLE_STATUS);
      expect(game.gameId).toBe('rm_abc');
      expect(game.gameStatus).toBe('playing');
      expect(game.gamePhase).toBe('discarding');
      expect(game.currentPlayerId).toBe('pl_1');
      expect(game.score).toBe(120);
      expect(game.remainingCount).toBe(72);
    });

    it('sets handTiles', () => {
      game.setGameStatus(SAMPLE_STATUS);
      expect(game.handTiles).toEqual(['1m', '2m', '3m']);
    });

    it('sets discardedTiles', () => {
      game.setGameStatus(SAMPLE_STATUS);
      expect(game.discardedTiles).toHaveLength(1);
      expect(game.discardedTiles[0].tile).toBe('5s');
    });

    it('sets pendingOps', () => {
      game.setGameStatus(SAMPLE_STATUS);
      expect(game.pendingOps).toHaveLength(1);
      expect(game.pendingOps[0].action).toBe('pong');
    });

    it('sets otherPlayers', () => {
      game.setGameStatus(SAMPLE_STATUS);
      expect(game.otherPlayers).toHaveLength(1);
      expect(game.otherPlayers[0].player_name).toBe('Bob');
    });

    it('ignores unknown keys without error', () => {
      expect(() =>
        game.setGameStatus({ unknown_field: 'value', game_id: 'rm_test' })
      ).not.toThrow();
      expect(game.gameId).toBe('rm_test');
    });
  });

  describe('setSettlement', () => {
    it('stores the settlement payload', () => {
      game.setSettlement(SAMPLE_SETTLEMENT);
      expect(game.settlement).toEqual(SAMPLE_SETTLEMENT);
      expect(game.settlement?.win_type).toBe('zi_mo');
      expect(game.settlement?.fan_shu).toBe(2);
    });
  });

  describe('reset', () => {
    it('clears all fields to initial values', () => {
      game.setGameStatus(SAMPLE_STATUS);
      game.setSettlement(SAMPLE_SETTLEMENT);
      game.reset();
      expect(game.gameId).toBeNull();
      expect(game.gameStatus).toBeNull();
      expect(game.gamePhase).toBeNull();
      expect(game.currentPlayerId).toBeNull();
      expect(game.handTiles).toHaveLength(0);
      expect(game.discardedTiles).toHaveLength(0);
      expect(game.pendingOps).toHaveLength(0);
      expect(game.otherPlayers).toHaveLength(0);
      expect(game.settlement).toBeNull();
      expect(game.score).toBe(0);
      expect(game.remainingCount).toBe(0);
    });
  });
});
