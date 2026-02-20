import { describe, it, expect, beforeEach } from 'vitest';
import { store } from '@/store';
import { useOperationValidation } from '@/composables/useOperationValidation';

/** Helper to reset all store state and set a known player session */
function setupStore(playerId: string): void {
  store.resetAll();
  store.room.setRoomInfo({ room_id: 'rm_test' });
  store.player.setSession('rm_test', playerId, 'Tester', false);
}

describe('useOperationValidation', () => {
  const SELF = 'pl_self';
  let validation: ReturnType<typeof useOperationValidation>;

  beforeEach(() => {
    setupStore(SELF);
    validation = useOperationValidation();
  });

  // ─── canDiscard ──────────────────────────────────────────────────────────
  describe('canDiscard', () => {
    it('returns true when phase=discarding, current player=self, tile in hand', () => {
      // 14 tiles: length % 3 === 2, which is the valid state for discarding
      store.game.setGameStatus({
        game_phase: 'discarding',
        current_player_id: SELF,
        hand_tiles: ['3m', '4m', '5m', '1m', '2m', '6m', '7m', '8m', '1p', '2p', '3p', '4p', '5p', '6p'],
      });
      expect(validation.canDiscard('3m')).toBe(true);
    });

    it('returns false when tile not in hand', () => {
      store.game.setGameStatus({
        game_phase: 'discarding',
        current_player_id: SELF,
        hand_tiles: ['3m'],
      });
      expect(validation.canDiscard('9z')).toBe(false);
    });

    it('returns false when not current player', () => {
      store.game.setGameStatus({
        game_phase: 'discarding',
        current_player_id: 'pl_other',
        hand_tiles: ['3m'],
      });
      expect(validation.canDiscard('3m')).toBe(false);
    });

    it('returns false when phase is not discarding', () => {
      store.game.setGameStatus({
        game_phase: 'drawing',
        current_player_id: SELF,
        hand_tiles: ['3m'],
      });
      expect(validation.canDiscard('3m')).toBe(false);
    });
  });

  // ─── canChow ─────────────────────────────────────────────────────────────
  describe('canChow', () => {
    it('returns true for valid chow with pending op', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        hand_tiles: ['2m', '3m', '5m'],
        pending_ops: [{ action: 'chow', player_id: SELF }],
      });
      expect(validation.canChow('4m', ['2m', '3m'])).toBe(true);
    });

    it('returns false when combine tiles not in hand', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        hand_tiles: ['1m', '5m'],
        pending_ops: [{ action: 'chow', player_id: SELF }],
      });
      expect(validation.canChow('4m', ['2m', '3m'])).toBe(false);
    });

    it('returns false when tiles do not form a valid sequence', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        hand_tiles: ['1m', '9m'],
        pending_ops: [{ action: 'chow', player_id: SELF }],
      });
      expect(validation.canChow('5m', ['1m', '9m'])).toBe(false);
    });

    it('returns false when chow not in pending_ops for self', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        hand_tiles: ['2m', '3m'],
        pending_ops: [{ action: 'pong', player_id: SELF }],
      });
      expect(validation.canChow('4m', ['2m', '3m'])).toBe(false);
    });

    it('returns false for z-suit tiles (no sequences)', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        hand_tiles: ['2z', '3z'],
        pending_ops: [{ action: 'chow', player_id: SELF }],
      });
      expect(validation.canChow('4z', ['2z', '3z'])).toBe(false);
    });
  });

  // ─── canPong ─────────────────────────────────────────────────────────────
  describe('canPong', () => {
    it('returns true when operation phase and pong pending for self', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        pending_ops: [{ action: 'pong', player_id: SELF }],
      });
      expect(validation.canPong()).toBe(true);
    });

    it('returns false when pending op is for another player', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        pending_ops: [{ action: 'pong', player_id: 'pl_other' }],
      });
      expect(validation.canPong()).toBe(false);
    });

    it('returns false when phase is not operation', () => {
      store.game.setGameStatus({
        game_phase: 'discarding',
        pending_ops: [{ action: 'pong', player_id: SELF }],
      });
      expect(validation.canPong()).toBe(false);
    });
  });

  // ─── canKong ─────────────────────────────────────────────────────────────
  describe('canKong', () => {
    it('ming: true when operation phase and kong in pending_ops for self', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        pending_ops: [{ action: 'kong', player_id: SELF }],
      });
      expect(validation.canKong('ming', '5m')).toBe(true);
    });

    it('ming: false when not in pending_ops', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        pending_ops: [],
      });
      expect(validation.canKong('ming', '5m')).toBe(false);
    });

    it('an/bu: true when discarding phase and self is current player', () => {
      store.game.setGameStatus({
        game_phase: 'discarding',
        current_player_id: SELF,
      });
      expect(validation.canKong('an', '5m')).toBe(true);
      expect(validation.canKong('bu', '5m')).toBe(true);
    });

    it('an/bu: false when not current player', () => {
      store.game.setGameStatus({
        game_phase: 'discarding',
        current_player_id: 'pl_other',
      });
      expect(validation.canKong('an', '5m')).toBe(false);
    });
  });

  // ─── canWin ──────────────────────────────────────────────────────────────
  describe('canWin', () => {
    it('ziMo=true: true when discarding and self is current player', () => {
      store.game.setGameStatus({
        game_phase: 'discarding',
        current_player_id: SELF,
      });
      expect(validation.canWin(true)).toBe(true);
    });

    it('ziMo=true: false when not current player', () => {
      store.game.setGameStatus({
        game_phase: 'discarding',
        current_player_id: 'pl_other',
      });
      expect(validation.canWin(true)).toBe(false);
    });

    it('ziMo=false: true when operation phase and win in pending_ops for self', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        pending_ops: [{ action: 'win', player_id: SELF }],
      });
      expect(validation.canWin(false)).toBe(true);
    });

    it('ziMo=false: false when win not in pending_ops', () => {
      store.game.setGameStatus({
        game_phase: 'operation',
        pending_ops: [],
      });
      expect(validation.canWin(false)).toBe(false);
    });
  });
});
