<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import AppLayout from '@/components/common/AppLayout.vue';
import TableLayout from '@/components/mahjong/game/TableLayout.vue';
import HandTiles from '@/components/mahjong/game/HandTiles.vue';
import DiscardPile from '@/components/mahjong/game/DiscardPile.vue';
import ShowTiles from '@/components/mahjong/game/ShowTiles.vue';
import OperationButtons from '@/components/mahjong/game/OperationButtons.vue';
import TurnIndicator from '@/components/mahjong/game/TurnIndicator.vue';
import KongPanel from '@/components/mahjong/game/KongPanel.vue';
import ChowPanel from '@/components/mahjong/game/ChowPanel.vue';
import WinResultBanner from '@/components/mahjong/game/WinResultBanner.vue';
import { useGameStatusPolling } from '@/composables/useGameStatusPolling';
import { useHeartbeat } from '@/composables/useHeartbeat';
import { store } from '@/store';
import { Popup } from '@/utils/popup';

const route = useRoute();
const { startPolling, stopPolling } = useGameStatusPolling();
const { start: startHeartbeat, stop: stopHeartbeat } = useHeartbeat();

const showKongPanel = ref(false);
const showChowPanel = ref(false);
const chowTargetTile = ref('');
const opButtonsRef = ref<InstanceType<typeof OperationButtons> | null>(null);

// Detect the invalid state: it's our turn to discard but hand count is wrong.
// handTiles.length % 3 must be 2 when discarding (draw/pong/chow always adds exactly
// enough tiles to reach a multiple-of-3 + 2 total before a discard is due).
const invalidHandCount = computed(
  () =>
    store.game.gamePhase === 'discarding' &&
    store.game.currentPlayerId === store.player.playerId &&
    store.game.handTiles.length % 3 !== 2
);

watch(invalidHandCount, (bad) => {
  if (bad) {
    Popup.showToast(
      `手牌数量异常（${store.game.handTiles.length} 张），无法打牌`,
      'fail'
    );
  }
});

onMounted(() => {
  // Ensure game ID is set in store (may come from URL if page is refreshed)
  const gameId = route.params.gameId as string;
  if (gameId && !store.game.gameId) {
    store.game.setGameStatus({ game_id: gameId });
  }
  startPolling();
  startHeartbeat();
});

onUnmounted(() => {
  stopPolling();
  stopHeartbeat();
});

function handleDiscard(tile: string): void {
  opButtonsRef.value?.handleDiscard(tile);
}

function handleChowSelect(targetTile: string): void {
  chowTargetTile.value = targetTile;
  showChowPanel.value = true;
}
</script>

<template>
  <AppLayout>
    <div class="game-view">
      <TurnIndicator />

      <TableLayout>
        <DiscardPile />
      </TableLayout>

      <ShowTiles />

      <OperationButtons
        ref="opButtonsRef"
        @request-kong="showKongPanel = true"
        @chow-select="handleChowSelect"
      />

      <HandTiles @discard="handleDiscard" />

      <KongPanel v-model:show="showKongPanel" />
      <ChowPanel
        v-model:show="showChowPanel"
        :target-tile="chowTargetTile"
      />
      <WinResultBanner />
    </div>
  </AppLayout>
</template>

<style scoped>
.game-view {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding-bottom: 8px;
}
</style>
