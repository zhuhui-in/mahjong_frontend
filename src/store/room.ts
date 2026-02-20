import { reactive } from 'vue';
import type { RoomState, PlayerInRoomState } from './types';

export type RoomStateInstance = RoomState & {
  setRoomInfo: (payload: {
    room_id?: string;
    host_id?: string;
    room_status?: string;
    current_player_count?: number;
    max_player_count?: number;
    players?: PlayerInRoomState[];
  }) => void;
  setPlayers: (players: PlayerInRoomState[]) => void;
  setReady: (playerId: string, isReady: boolean) => void;
  reset: () => void;
};

export function createRoomState(): RoomStateInstance {
  const state = reactive<RoomState>({
    roomId: null,
    hostId: null,
    roomStatus: null,
    currentPlayerCount: 0,
    maxPlayerCount: 4,
    players: [],
  }) as RoomStateInstance;

  state.setRoomInfo = function (payload) {
    if (payload.room_id !== undefined) state.roomId = payload.room_id;
    if (payload.host_id !== undefined) state.hostId = payload.host_id;
    if (payload.room_status !== undefined) {
      state.roomStatus = payload.room_status as RoomState['roomStatus'];
    }
    if (payload.current_player_count !== undefined) {
      state.currentPlayerCount = payload.current_player_count;
    }
    if (payload.max_player_count !== undefined) {
      state.maxPlayerCount = payload.max_player_count;
    }
    if (payload.players !== undefined) {
      state.players = payload.players;
    }
  };

  state.setPlayers = function (players) {
    state.players = players;
    state.currentPlayerCount = players.length;
  };

  state.setReady = function (playerId, isReady) {
    const player = state.players.find((p) => p.player_id === playerId);
    if (player) player.is_ready = isReady;
  };

  state.reset = function () {
    state.roomId = null;
    state.hostId = null;
    state.roomStatus = null;
    state.currentPlayerCount = 0;
    state.maxPlayerCount = 4;
    state.players = [];
  };

  return state;
}
