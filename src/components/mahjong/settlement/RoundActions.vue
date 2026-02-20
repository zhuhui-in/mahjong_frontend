<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { resetGame } from '@/api/game';
import { store } from '@/store';
import { useLeaveRoom } from '@/composables/useLeaveRoom';
import { Popup } from '@/utils/popup';
import { parseApiError } from '@/utils/error';

const router = useRouter();
const { leaveAndRedirect } = useLeaveRoom();
const nextLoading = ref(false);

async function handleNextRound(): Promise<void> {
  const roomId = store.room.roomId;
  const playerId = store.player.playerId;
  if (!roomId || !playerId) return;

  nextLoading.value = true;
  try {
    const result = await resetGame(roomId, playerId);
    if (result.code !== 0 || !result.data) {
      Popup.showToast(result.msg || '重置失败', 'fail');
      return;
    }
    // Merge reset player list (no player_name), keep names from room store
    const updatedPlayers = result.data.players.map((p) => {
      const existing = store.room.players.find((rp) => rp.player_id === p.player_id);
      return {
        player_id: p.player_id,
        player_name: existing?.player_name ?? p.player_id,
        is_ready: p.is_ready,
      };
    });
    store.room.setRoomInfo({
      room_status: result.data.room_status,
      players: updatedPlayers,
    });
    store.game.reset();
    await router.push(`/room/${roomId}`);
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    nextLoading.value = false;
  }
}

function handleLeave(): void {
  Popup.showConfirm({
    title: '退出房间',
    message: '确认退出房间？',
    onConfirm: () => leaveAndRedirect(),
  });
}
</script>

<template>
  <div class="round-actions">
    <van-button
      v-if="store.player.isHost"
      round
      block
      type="primary"
      :loading="nextLoading"
      @click="handleNextRound"
    >
      下一局
    </van-button>
    <van-button
      round
      block
      type="default"
      style="margin-top: 8px"
      @click="handleLeave"
    >
      退出房间
    </van-button>
  </div>
</template>

<style scoped>
.round-actions {
  padding: 16px;
}
</style>
