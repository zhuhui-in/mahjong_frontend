import { useRouter } from 'vue-router';
import { store } from '@/store';
import { leaveRoom } from '@/api/room';
import { parseApiError } from '@/utils/error';
import { Popup } from '@/utils/popup';

export interface UseLeaveRoomReturn {
  leaveAndRedirect(): Promise<void>;
}

export function useLeaveRoom(): UseLeaveRoomReturn {
  const router = useRouter();

  async function leaveAndRedirect(): Promise<void> {
    const roomId = store.room.roomId;
    const playerId = store.player.playerId;

    if (roomId && playerId) {
      try {
        await leaveRoom(roomId, playerId);
      } catch (err) {
        // Log but still proceed with local cleanup so the user can leave
        console.warn('[useLeaveRoom] leave API error', parseApiError(err));
        Popup.showToast('退出房间时出现错误，已本地清理', 'fail');
      }
    }

    store.resetAll();
    await router.push('/');
  }

  return { leaveAndRedirect };
}
