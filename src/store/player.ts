import { reactive } from 'vue';
import type { PlayerState } from './types';

export type PlayerStateInstance = PlayerState & {
  setSession: (
    roomId: string,
    playerId: string,
    playerName: string,
    isHost: boolean
  ) => void;
  setHeartbeat: (
    lastActiveTime: number,
    onlineStatus: 'online' | 'offline' | 'away'
  ) => void;
  reset: () => void;
};

export function createPlayerState(): PlayerStateInstance {
  const state = reactive<PlayerState>({
    playerId: null,
    playerName: null,
    isHost: false,
    lastActiveTime: null,
    onlineStatus: null,
  }) as PlayerStateInstance;

  // roomId is intentionally unused — caller sets store.room via setRoomInfo
  state.setSession = function (_roomId, playerId, playerName, isHost) {
    state.playerId = playerId;
    state.playerName = playerName;
    state.isHost = isHost;
  };

  state.setHeartbeat = function (lastActiveTime, onlineStatus) {
    state.lastActiveTime = lastActiveTime;
    state.onlineStatus = onlineStatus;
  };

  state.reset = function () {
    state.playerId = null;
    state.playerName = null;
    state.isHost = false;
    state.lastActiveTime = null;
    state.onlineStatus = null;
  };

  return state;
}
