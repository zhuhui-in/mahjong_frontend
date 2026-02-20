<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ready as readyApi, getRoomInfo } from '@/api/room';
import { startGame } from '@/api/game';
import { store } from '@/store';
import { Popup } from '@/utils/popup';
import { parseApiError } from '@/utils/error';

const router = useRouter();
const readyLoading = ref(false);
const startLoading = ref(false);

const selfPlayer = computed(() =>
  store.room.players.find((p) => p.player_id === store.player.playerId)
);
const isReady = computed(() => selfPlayer.value?.is_ready ?? false);

const canStart = computed(() => {
  const total = store.room.players.length;
  const allReady = total === 4 && store.room.players.every((p) => p.is_ready);
  return store.player.isHost && allReady && store.room.roomStatus === 'waiting';
});

async function handleReady(): Promise<void> {
  const roomId = store.room.roomId;
  const playerId = store.player.playerId;
  if (!roomId || !playerId) return;

  readyLoading.value = true;
  try {
    const result = await readyApi(roomId, playerId);
    if (result.code !== 0) {
      Popup.showToast(result.msg || '准备失败', 'fail');
      return;
    }
    store.room.setReady(playerId, result.data?.is_ready ?? true);
    Popup.showToast('已准备', 'success');
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    readyLoading.value = false;
  }
}

async function handleStartGame(): Promise<void> {
  const roomId = store.room.roomId;
  const playerId = store.player.playerId;
  if (!roomId || !playerId) return;

  startLoading.value = true;
  try {
    const result = await startGame(roomId, playerId);
    if (result.code !== 0 || !result.data) {
      Popup.showToast(result.msg || '开局失败', 'fail');
      return;
    }
    // Fetch full game status before navigating
    const infoResult = await getRoomInfo(roomId);
    if (infoResult.code === 0 && infoResult.data) {
      store.room.setRoomInfo(infoResult.data);
    }
    store.game.setGameStatus({ game_id: roomId, game_status: result.data.game_status });
    await router.push(`/game/${roomId}`);
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    startLoading.value = false;
  }
}
</script>

<template>
  <div class="ready-control">
    <van-button
      v-if="!isReady"
      round
      block
      type="primary"
      :loading="readyLoading"
      @click="handleReady"
    >
      准备
    </van-button>
    <van-button v-else round block type="success" disabled>
      已准备
    </van-button>

    <van-button
      v-if="store.player.isHost"
      round
      block
      type="warning"
      :disabled="!canStart"
      :loading="startLoading"
      style="margin-top: 8px"
      @click="handleStartGame"
    >
      {{ canStart ? '开始游戏' : '等待全员准备…' }}
    </van-button>
  </div>
</template>

<style scoped>
.ready-control {
  padding: 16px;
}
</style>
