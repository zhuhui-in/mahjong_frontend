<script setup lang="ts">
import { ref, computed } from 'vue';
import { store } from '@/store';
import { useOperationValidation } from '@/composables/useOperationValidation';
import { draw, discard, pong, win, pass } from '@/api/game';
import { Popup } from '@/utils/popup';
import { parseApiError } from '@/utils/error';

const emit = defineEmits<{
  (e: 'requestKong'): void;
  (e: 'chowSelect', targetTile: string): void;
}>();

const { canDiscard, canPong, canKong, canWin } = useOperationValidation();
const loading = ref(false);

const roomId = computed(() => store.room.roomId ?? '');
const playerId = computed(() => store.player.playerId ?? '');

// The most recently discarded tile (last entry from pile or pending context)
const lastDiscardedTile = computed(
  () => store.game.discardedTiles[store.game.discardedTiles.length - 1]?.tile ?? ''
);

const showDraw = computed(
  () =>
    store.game.gamePhase === 'drawing' &&
    store.game.currentPlayerId === store.player.playerId
);

const showDiscard = computed(
  () =>
    store.game.gamePhase === 'discarding' &&
    store.game.currentPlayerId === store.player.playerId
);

const showPong = computed(() => canPong());
const showChow = computed(
  () =>
    store.game.gamePhase === 'operation' &&
    store.game.pendingOps.some(
      (op) => op.action === 'chow' && op.player_id === store.player.playerId
    )
);
const showKong = computed(
  () =>
    canKong('ming', lastDiscardedTile.value) ||
    canKong('bu', '') ||
    canKong('an', '')
);
const showWin = computed(
  () =>
    canWin(store.game.gamePhase === 'discarding') ||
    canWin(false)
);
const showPass = computed(() => store.game.gamePhase === 'operation');

async function handleDraw(): Promise<void> {
  loading.value = true;
  try {
    const result = await draw(roomId.value, playerId.value);
    if (result.code !== 0) Popup.showToast(result.msg || '摸牌失败', 'fail');
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    loading.value = false;
  }
}

async function handleDiscard(tile: string): Promise<void> {
  if (!canDiscard(tile)) {
    Popup.showToast('不能打出该牌', 'fail');
    return;
  }
  loading.value = true;
  try {
    const result = await discard(roomId.value, playerId.value, tile);
    if (result.code !== 0) Popup.showToast(result.msg || '打牌失败', 'fail');
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    loading.value = false;
  }
}

async function handlePong(): Promise<void> {
  loading.value = true;
  try {
    const result = await pong(roomId.value, playerId.value);
    if (result.code !== 0) Popup.showToast(result.msg || '碰牌失败', 'fail');
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    loading.value = false;
  }
}

async function handleChow(): Promise<void> {
  emit('chowSelect', lastDiscardedTile.value);
}

async function handleWin(): Promise<void> {
  const ziMo = store.game.gamePhase === 'discarding';
  loading.value = true;
  try {
    const result = await win(roomId.value, playerId.value, ziMo);
    if (result.code !== 0) Popup.showToast(result.msg || '胡牌失败', 'fail');
    else if (result.data?.settlement) {
      store.game.setSettlement(result.data.settlement as import('@/store/types').SettlementPayload);
    }
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    loading.value = false;
  }
}

async function handlePass(): Promise<void> {
  const myOp = store.game.pendingOps.find(
    (op) => op.player_id === store.player.playerId
  );
  if (!myOp) return;
  loading.value = true;
  try {
    const result = await pass(
      roomId.value,
      playerId.value,
      myOp.action as 'win' | 'kong' | 'pong' | 'chow'
    );
    if (result.code !== 0) Popup.showToast(result.msg || '放弃失败', 'fail');
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    loading.value = false;
  }
}

// expose handleDiscard so parent (GameView/HandTiles) can call it
defineExpose({ handleDiscard });
</script>

<template>
  <div class="operation-buttons">
    <van-button
      v-if="showDraw"
      type="primary"
      size="small"
      :loading="loading"
      @click="handleDraw"
    >
      摸牌
    </van-button>
    <van-button
      v-if="showChow"
      type="primary"
      size="small"
      :loading="loading"
      @click="handleChow"
    >
      吃
    </van-button>
    <van-button
      v-if="showPong"
      type="warning"
      size="small"
      :loading="loading"
      @click="handlePong"
    >
      碰
    </van-button>
    <van-button
      v-if="showKong"
      type="warning"
      size="small"
      :loading="loading"
      @click="emit('requestKong')"
    >
      杠
    </van-button>
    <van-button
      v-if="showWin"
      type="danger"
      size="small"
      :loading="loading"
      @click="handleWin"
    >
      胡
    </van-button>
    <van-button
      v-if="showPass"
      type="default"
      size="small"
      :loading="loading"
      @click="handlePass"
    >
      过
    </van-button>
    <van-button
      v-if="showDiscard"
      type="default"
      size="small"
      disabled
    >
      点击手牌打牌
    </van-button>
  </div>
</template>

<style scoped>
.operation-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 16px;
  justify-content: center;
}
</style>
