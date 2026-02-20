<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppLayout from '@/components/common/AppLayout.vue';
import SettlementSummary from '@/components/mahjong/settlement/SettlementSummary.vue';
import ScoreChanges from '@/components/mahjong/settlement/ScoreChanges.vue';
import RoundActions from '@/components/mahjong/settlement/RoundActions.vue';
import { getSettlement } from '@/api/game';
import { getRoomInfo } from '@/api/room';
import { store } from '@/store';
import { parseApiError } from '@/utils/error';
import { Popup } from '@/utils/popup';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
let pollTimer: ReturnType<typeof setInterval> | null = null;

async function pollRoomStatus(): Promise<void> {
  const roomId = store.room.roomId ?? (route.params.gameId as string);
  if (!roomId) return;
  try {
    const result = await getRoomInfo(roomId);
    if (result.code === 0 && result.data?.room_status === 'waiting') {
      stopPolling();
      store.game.reset();
      store.room.setRoomInfo(result.data);
      await router.push(`/room/${roomId}`);
    }
  } catch {
    // polling errors are non-fatal; keep trying
  }
}

function stopPolling(): void {
  if (pollTimer !== null) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

onMounted(async () => {
  // If settlement already cached in store, skip fetch
  if (!store.game.settlement) {
    const gameId = route.params.gameId as string;
    if (gameId) {
      loading.value = true;
      try {
        const result = await getSettlement(gameId);
        if (result.code === 0 && result.data?.settlement) {
          store.game.setSettlement(result.data.settlement as import('@/store/types').SettlementPayload);
        } else if (result.code !== 0) {
          Popup.showDialog({ title: '结算', message: result.msg || '获取结算信息失败' });
        }
      } catch (err) {
        Popup.showDialog({ message: parseApiError(err).msg });
      } finally {
        loading.value = false;
      }
    }
  }

  // Poll for room status so non-host players are redirected when the host
  // resets the game for the next round.
  pollTimer = setInterval(() => void pollRoomStatus(), 3000);
});

onUnmounted(() => {
  stopPolling();
});
</script>

<template>
  <AppLayout title="本局结算">
    <van-loading v-if="loading" class="settlement-view__loading" />
    <template v-else>
      <SettlementSummary />
      <ScoreChanges />
      <RoundActions />
    </template>
  </AppLayout>
</template>

<style scoped>
.settlement-view__loading {
  display: flex;
  justify-content: center;
  padding: 48px;
}
</style>
