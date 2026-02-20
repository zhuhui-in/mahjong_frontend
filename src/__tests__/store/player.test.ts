import { describe, it, expect, beforeEach } from 'vitest';
import { createPlayerState } from '@/store/player';

describe('store/player', () => {
  let player: ReturnType<typeof createPlayerState>;

  beforeEach(() => {
    player = createPlayerState();
  });

  describe('setSession', () => {
    it('stores playerId, playerName, and isHost', () => {
      player.setSession('rm_abc', 'pl_001', 'Alice', true);
      expect(player.playerId).toBe('pl_001');
      expect(player.playerName).toBe('Alice');
      expect(player.isHost).toBe(true);
    });

    it('works for non-host player', () => {
      player.setSession('rm_abc', 'pl_002', 'Bob', false);
      expect(player.isHost).toBe(false);
    });

    it('roomId param is intentionally not stored in PlayerState', () => {
      player.setSession('rm_abc', 'pl_001', 'Alice', false);
      // PlayerState has no roomId field — ensure no extra field leaks
      expect('roomId' in player).toBe(false);
    });
  });

  describe('setHeartbeat', () => {
    it('updates lastActiveTime and onlineStatus', () => {
      player.setHeartbeat(1740000010, 'online');
      expect(player.lastActiveTime).toBe(1740000010);
      expect(player.onlineStatus).toBe('online');
    });

    it('can set offline status', () => {
      player.setHeartbeat(1740000000, 'offline');
      expect(player.onlineStatus).toBe('offline');
    });
  });

  describe('reset', () => {
    it('clears all fields', () => {
      player.setSession('rm_abc', 'pl_001', 'Alice', true);
      player.setHeartbeat(1740000010, 'online');
      player.reset();
      expect(player.playerId).toBeNull();
      expect(player.playerName).toBeNull();
      expect(player.isHost).toBe(false);
      expect(player.lastActiveTime).toBeNull();
      expect(player.onlineStatus).toBeNull();
    });
  });
});
