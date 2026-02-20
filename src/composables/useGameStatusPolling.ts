import { ref, type Ref } from 'vue';
import { useRouter } from 'vue-router';
import { store } from '@/store';
import { getGameStatus } from '@/api/game';
import { parseApiError } from '@/utils/error';

const POLL_INTERVAL_MS = 2000;

export interface UseGameStatusPollingReturn {
  startPolling(): void;
  stopPolling(): void;
  lastUpdated: Ref<number | null>;
}

export function useGameStatusPolling(): UseGameStatusPollingReturn {
  const lastUpdated = ref<number | null>(null);
  const router = useRouter();
  let timerId: ReturnType<typeof setInterval> | null = null;

  async function poll(): Promise<void> {
    const gameId = store.game.gameId ?? store.room.roomId;
    const playerId = store.player.playerId;
    if (!gameId || !playerId) return;

    try {
      const result = await getGameStatus(gameId, playerId);
      if (result.code === 0 && result.data) {
        store.game.setGameStatus(result.data as unknown as Record<string, unknown>);
        lastUpdated.value = Date.now();

        if (result.data.game_status === 'ended') {
          stopPolling();
          await router.push(`/settlement/${gameId}`);
        }
      }
    } catch (err) {
      console.warn('[useGameStatusPolling] poll error', parseApiError(err));
    }
  }

  function startPolling(): void {
    if (timerId !== null) return;
    void poll();
    timerId = setInterval(() => void poll(), POLL_INTERVAL_MS);
  }

  function stopPolling(): void {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  return { startPolling, stopPolling, lastUpdated };
}
