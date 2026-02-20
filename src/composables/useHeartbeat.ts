import { store } from '@/store';
import { heartbeat } from '@/api/player';
import { parseApiError } from '@/utils/error';

const HEARTBEAT_INTERVAL_MS = 15000;

export interface UseHeartbeatReturn {
  start(): void;
  stop(): void;
}

export function useHeartbeat(): UseHeartbeatReturn {
  let timerId: ReturnType<typeof setInterval> | null = null;

  async function sendHeartbeat(): Promise<void> {
    const roomId = store.room.roomId;
    const playerId = store.player.playerId;
    if (!roomId || !playerId) return;

    try {
      const result = await heartbeat(roomId, playerId);
      if (result.code === 0 && result.data) {
        store.player.setHeartbeat(result.data.last_active_time, result.data.online_status);
      }
    } catch (err) {
      console.warn('[useHeartbeat] heartbeat error', parseApiError(err));
    }
  }

  function start(): void {
    if (timerId !== null) return;
    void sendHeartbeat();
    timerId = setInterval(() => void sendHeartbeat(), HEARTBEAT_INTERVAL_MS);
  }

  function stop(): void {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  return { start, stop };
}
