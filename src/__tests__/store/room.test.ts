import { describe, it, expect, beforeEach } from 'vitest';
import { createRoomState } from '@/store/room';

describe('store/room', () => {
  let room: ReturnType<typeof createRoomState>;

  beforeEach(() => {
    room = createRoomState();
  });

  describe('setRoomInfo', () => {
    it('sets roomId', () => {
      room.setRoomInfo({ room_id: 'rm_abc123' });
      expect(room.roomId).toBe('rm_abc123');
    });

    it('sets hostId', () => {
      room.setRoomInfo({ host_id: 'pl_host01' });
      expect(room.hostId).toBe('pl_host01');
    });

    it('sets roomStatus', () => {
      room.setRoomInfo({ room_status: 'playing' });
      expect(room.roomStatus).toBe('playing');
    });

    it('sets player counts', () => {
      room.setRoomInfo({ current_player_count: 2, max_player_count: 4 });
      expect(room.currentPlayerCount).toBe(2);
      expect(room.maxPlayerCount).toBe(4);
    });

    it('sets players list', () => {
      const players = [
        { player_id: 'pl_1', player_name: 'Alice', is_ready: false },
        { player_id: 'pl_2', player_name: 'Bob', is_ready: true },
      ];
      room.setRoomInfo({ players });
      expect(room.players).toEqual(players);
    });

    it('is partial — does not overwrite unspecified fields', () => {
      room.setRoomInfo({ room_id: 'rm_abc' });
      room.setRoomInfo({ host_id: 'pl_h' });
      expect(room.roomId).toBe('rm_abc');
      expect(room.hostId).toBe('pl_h');
    });
  });

  describe('setPlayers', () => {
    it('replaces players and updates currentPlayerCount', () => {
      const players = [
        { player_id: 'pl_1', player_name: 'Alice', is_ready: false },
        { player_id: 'pl_2', player_name: 'Bob', is_ready: false },
        { player_id: 'pl_3', player_name: 'Carol', is_ready: true },
      ];
      room.setPlayers(players);
      expect(room.players).toHaveLength(3);
      expect(room.currentPlayerCount).toBe(3);
    });
  });

  describe('setReady', () => {
    it('updates is_ready for matching player', () => {
      room.setPlayers([
        { player_id: 'pl_1', player_name: 'Alice', is_ready: false },
        { player_id: 'pl_2', player_name: 'Bob', is_ready: false },
      ]);
      room.setReady('pl_1', true);
      expect(room.players.find((p) => p.player_id === 'pl_1')?.is_ready).toBe(true);
      expect(room.players.find((p) => p.player_id === 'pl_2')?.is_ready).toBe(false);
    });

    it('does nothing for unknown playerId', () => {
      room.setPlayers([{ player_id: 'pl_1', player_name: 'Alice', is_ready: false }]);
      expect(() => room.setReady('pl_unknown', true)).not.toThrow();
    });
  });

  describe('reset', () => {
    it('clears all state to initial values', () => {
      room.setRoomInfo({
        room_id: 'rm_xyz',
        host_id: 'pl_h',
        room_status: 'playing',
        current_player_count: 4,
        max_player_count: 4,
        players: [{ player_id: 'pl_1', player_name: 'A', is_ready: true }],
      });
      room.reset();
      expect(room.roomId).toBeNull();
      expect(room.hostId).toBeNull();
      expect(room.roomStatus).toBeNull();
      expect(room.currentPlayerCount).toBe(0);
      expect(room.maxPlayerCount).toBe(4);
      expect(room.players).toHaveLength(0);
    });
  });
});
