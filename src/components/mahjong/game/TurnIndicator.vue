<script setup lang="ts">
import { computed } from 'vue';
import { store } from '@/store';

const phaseLabel = computed(() => {
  const map: Record<string, string> = {
    drawing: '摸牌',
    discarding: '打牌',
    operation: '等待操作',
  };
  return store.game.gamePhase ? (map[store.game.gamePhase] ?? store.game.gamePhase) : '-';
});

const currentName = computed(() => {
  if (!store.game.currentPlayerId) return '-';
  if (store.game.currentPlayerId === store.player.playerId) return '你';
  const other = store.game.otherPlayers.find(
    (p) => p.player_id === store.game.currentPlayerId
  );
  return other?.player_name ?? store.game.currentPlayerId;
});

const isSelfTurn = computed(
  () => store.game.currentPlayerId === store.player.playerId
);
</script>

<template>
  <div class="turn-indicator">
    <van-tag :type="isSelfTurn ? 'danger' : 'primary'" size="large">
      {{ currentName }} · {{ phaseLabel }}
    </van-tag>
    <span class="turn-indicator__remaining">
      剩余 {{ store.game.remainingCount }} 张
    </span>
  </div>
</template>

<style scoped>
.turn-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
}

.turn-indicator__remaining {
  font-size: 0.75rem;
  color: var(--van-text-color-2);
}
</style>
