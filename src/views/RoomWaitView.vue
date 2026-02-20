<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppLayout from '@/components/common/AppLayout.vue';
import RoomInfo from '@/components/mahjong/room/RoomInfo.vue';
import PlayerList from '@/components/mahjong/room/PlayerList.vue';
import ReadyControl from '@/components/mahjong/room/ReadyControl.vue';
import { useHeartbeat } from '@/composables/useHeartbeat';
import { useLeaveRoom } from '@/composables/useLeaveRoom';
import { getRoomInfo } from '@/api/room';
import { store } from '@/store';
import { Popup } from '@/utils/popup';
import { parseApiError } from '@/utils/error';

const route = useRoute();
const router = useRouter();
const { start: startHeartbeat, stop: stopHeartbeat } = useHeartbeat();
const { leaveAndRedirect } = useLeaveRoom();

const loading = ref(false);
let pollTimer: ReturnType<typeof setInterval> | null = null;

async function fetchRoomInfo(): Promise<void> {
  const roomId = route.params.roomId as string;
  if (!roomId) return;
  try {
    const result = await getRoomInfo(roomId);
    if (result.code === 0 && result.data) {
      store.room.setRoomInfo(result.data);
      if (result.data.room_status === 'playing') {
        stopPolling();
        await router.push(`/game/${roomId}`);
      }
    }
  } catch (err) {
    console.warn('[RoomWaitView] fetchRoomInfo error', parseApiError(err));
  }
}

function stopPolling(): void {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

function handleLeave(): void {
  Popup.showConfirm({
    title: '退出房间',
    message: '确认退出房间？',
    onConfirm: () => leaveAndRedirect(),
  });
}

onMounted(async () => {
  loading.value = true;
  await fetchRoomInfo();
  loading.value = false;

  startHeartbeat();
  pollTimer = setInterval(() => void fetchRoomInfo(), 3000);
});

onUnmounted(() => {
  stopHeartbeat();
  stopPolling();
});
</script>

<template>
  <AppLayout title="房间等待">
    <van-loading v-if="loading" class="room-wait-view__loading" />
    <template v-else>
      <RoomInfo />
      <PlayerList />
      <ReadyControl />
      <div class="room-wait-view__leave">
        <van-button round block type="default" @click="handleLeave">
          退出房间
        </van-button>
      </div>
    </template>
  </AppLayout>
</template>

<style scoped>
.room-wait-view__loading {
  display: flex;
  justify-content: center;
  padding: 48px;
}

.room-wait-view__leave {
  padding: 0 16px 24px;
}
</style>
