<script setup lang="ts">
import { ref, computed } from 'vue';
import { store } from '@/store';
import { kong } from '@/api/game';
import { Popup } from '@/utils/popup';
import { parseApiError } from '@/utils/error';

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void;
  (e: 'done'): void;
}>();

const kongType = ref<'ming' | 'bu' | 'an'>('ming');
const targetTile = ref('');
const loading = ref(false);

const kongTypeOptions = [
  { text: '明杠（别人打出）', value: 'ming' },
  { text: '补杠（碰后摸到）', value: 'bu' },
  { text: '暗杠（手牌四张）', value: 'an' },
];

// Candidate tiles for anKong or buKong
const candidateTiles = computed<string[]>(() => {
  if (kongType.value === 'ming') {
    const last = store.game.discardedTiles[store.game.discardedTiles.length - 1];
    return last ? [last.tile] : [];
  }
  if (kongType.value === 'an') {
    const counts: Record<string, number> = {};
    for (const t of store.game.handTiles) counts[t] = (counts[t] ?? 0) + 1;
    return Object.entries(counts)
      .filter(([, c]) => c >= 4)
      .map(([t]) => t);
  }
  // bu: find tiles already in show_tiles as pong
  return store.game.showTiles
    .filter((st) => st.type === 'pong')
    .map((st) => st.tiles[0]);
});

async function handleConfirm(): Promise<void> {
  if (!targetTile.value) {
    Popup.showToast('请选择杠牌', 'fail');
    return;
  }
  const roomId = store.room.roomId;
  const playerId = store.player.playerId;
  if (!roomId || !playerId) return;

  loading.value = true;
  try {
    const result = await kong(roomId, playerId, kongType.value, targetTile.value);
    if (result.code !== 0) {
      Popup.showToast(result.msg || '杠牌失败', 'fail');
    } else {
      emit('update:show', false);
      emit('done');
    }
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <van-popup
    :show="props.show"
    position="bottom"
    round
    @update:show="emit('update:show', $event)"
  >
    <div class="kong-panel">
      <p class="kong-panel__title">选择杠牌方式</p>
      <van-radio-group v-model="kongType">
        <van-cell-group>
          <van-cell
            v-for="opt in kongTypeOptions"
            :key="opt.value"
            :title="opt.text"
            clickable
            @click="kongType = opt.value as 'ming' | 'bu' | 'an'"
          >
            <template #right-icon>
              <van-radio :name="opt.value" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>

      <div v-if="candidateTiles.length > 0" class="kong-panel__tiles">
        <span class="kong-panel__label">选择牌面：</span>
        <van-button
          v-for="t in candidateTiles"
          :key="t"
          size="small"
          :type="targetTile === t ? 'primary' : 'default'"
          @click="targetTile = t"
        >
          {{ t }}
        </van-button>
      </div>
      <van-empty v-else description="当前无可杠牌" />

      <div class="kong-panel__actions">
        <van-button
          round
          block
          type="primary"
          :loading="loading"
          :disabled="!targetTile"
          @click="handleConfirm"
        >
          确认杠牌
        </van-button>
      </div>
    </div>
  </van-popup>
</template>

<style scoped>
.kong-panel {
  padding: 16px;
}

.kong-panel__title {
  text-align: center;
  font-weight: bold;
  margin-bottom: 12px;
}

.kong-panel__tiles {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}

.kong-panel__label {
  font-size: 0.875rem;
}

.kong-panel__actions {
  margin-top: 16px;
}
</style>
