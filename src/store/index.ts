import type { RoomStateInstance } from './room';
import type { GameStateInstance } from './game';
import type { PlayerStateInstance } from './player';
import { createRoomState } from './room';
import { createGameState } from './game';
import { createPlayerState } from './player';

export interface Store {
  readonly room: RoomStateInstance;
  readonly game: GameStateInstance;
  readonly player: PlayerStateInstance;
  resetAll(): void;
}

const room = createRoomState();
const game = createGameState();
const player = createPlayerState();

export const store: Store = {
  room,
  game,
  player,
  resetAll(): void {
    room.reset();
    game.reset();
    player.reset();
  },
};

export { room, game, player };
export type { RoomStateInstance, GameStateInstance, PlayerStateInstance };
export * from './types';
