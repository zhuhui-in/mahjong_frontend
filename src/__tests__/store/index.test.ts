import { describe, it, expect, beforeEach } from 'vitest';
import { createRoomState } from '@/store/room';
import { createGameState } from '@/store/game';
import { createPlayerState } from '@/store/player';

/**
 * Test the resetAll pattern by composing fresh instances,
 * mirroring exactly how store/index.ts works.
 */
describe('store/index (resetAll)', () => {
  let room: ReturnType<typeof createRoomState>;
  let game: ReturnType<typeof createGameState>;
  let player: ReturnType<typeof createPlayerState>;

  function resetAll(): void {
    room.reset();
    game.reset();
    player.reset();
  }

  beforeEach(() => {
    room = createRoomState();
    game = createGameState();
    player = createPlayerState();
  });

  it('resetAll clears room, game, and player states together', () => {
    // Populate all three stores
    room.setRoomInfo({ room_id: 'rm_abc', room_status: 'playing' });
    game.setGameStatus({ game_id: 'rm_abc', game_status: 'playing', hand_tiles: ['1m'] });
    player.setSession('rm_abc', 'pl_001', 'Alice', true);

    resetAll();

    expect(room.roomId).toBeNull();
    expect(room.roomStatus).toBeNull();
    expect(game.gameId).toBeNull();
    expect(game.handTiles).toHaveLength(0);
    expect(player.playerId).toBeNull();
    expect(player.playerName).toBeNull();
  });

  it('calling resetAll on already-reset stores is idempotent', () => {
    resetAll();
    resetAll(); // should not throw
    expect(room.roomId).toBeNull();
    expect(player.playerId).toBeNull();
  });
});
