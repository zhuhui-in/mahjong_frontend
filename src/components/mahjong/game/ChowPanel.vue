<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { store } from '@/store';
import { chow } from '@/api/game';
import { getTileImagePath, parseTileCode } from '@/utils/tile';
import { Popup } from '@/utils/popup';
import { parseApiError } from '@/utils/error';
import type { TileCode } from '@/types';

const props = defineProps<{
  show: boolean;
  targetTile: string;
}>();

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void;
  (e: 'done'): void;
}>();

const selectedCombo = ref<[string, string] | null>(null);
const loading = ref(false);

// Reset selection whenever the panel opens for a new target tile.
watch(() => props.targetTile, () => { selectedCombo.value = null; });

/**
 * Compute every valid [a, b] pair from the current hand such that
 * {a, b, targetTile} forms a legal sequence (same non-z suit, consecutive ranks).
 */
const validCombos = computed<[string, string][]>(() => {
  const target = props.targetTile;
  if (!target) return [];
  try {
    const { suit, rank } = parseTileCode(target as TileCode);
    if (suit === 'z') return [];

    // The three possible relative positions of the target inside the sequence.
    const pairRanks: [number, number][] = [
      [rank - 2, rank - 1],
      [rank - 1, rank + 1],
      [rank + 1, rank + 2],
    ].filter(([a, b]) => a >= 1 && b <= 9) as [number, number][];

    const hand = [...store.game.handTiles];
    const result: [string, string][] = [];

    for (const [r1, r2] of pairRanks) {
      const t1 = `${r1}${suit}`;
      const t2 = `${r2}${suit}`;
      const handCopy = [...hand];
      const i1 = handCopy.indexOf(t1);
      if (i1 === -1) continue;
      handCopy.splice(i1, 1);
      const i2 = handCopy.indexOf(t2);
      if (i2 === -1) continue;
      result.push([t1, t2]);
    }
    return result;
  } catch {
    return [];
  }
});

function comboKey(combo: [string, string]): string {
  return combo.join(',');
}

function isSelected(combo: [string, string]): boolean {
  return selectedCombo.value !== null && comboKey(selectedCombo.value) === comboKey(combo);
}

async function handleConfirm(): Promise<void> {
  if (!selectedCombo.value) {
    Popup.showToast('请选择配牌组合', 'fail');
    return;
  }
  const roomId = store.room.roomId;
  const playerId = store.player.playerId;
  if (!roomId || !playerId) return;

  loading.value = true;
  try {
    const result = await chow(roomId, playerId, props.targetTile, selectedCombo.value);
    if (result.code !== 0) {
      Popup.showToast(result.msg || '吃牌失败', 'fail');
    } else {
      if (result.data?.current_player_id) {
        store.game.setGameStatus({
          game_phase: 'discarding',
          current_player_id: result.data.current_player_id,
          pending_ops: [],
        });
      }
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
    <div class="chow-panel">
      <p class="chow-panel__title">选择吃牌组合</p>

      <div class="chow-panel__target">
        <span class="chow-panel__label">要吃的牌：</span>
        <img
          :src="getTileImagePath(props.targetTile as TileCode)"
          :alt="props.targetTile"
          class="chow-panel__tile"
        />
      </div>

      <template v-if="validCombos.length > 0">
        <p class="chow-panel__label">选择手牌配合：</p>
        <div class="chow-panel__combos">
          <button
            v-for="combo in validCombos"
            :key="comboKey(combo)"
            class="chow-panel__combo"
            :class="{ 'chow-panel__combo--selected': isSelected(combo) }"
            @click="selectedCombo = combo"
          >
            <img
              v-for="t in combo"
              :key="t"
              :src="getTileImagePath(t as TileCode)"
              :alt="t"
              class="chow-panel__tile"
            />
          </button>
        </div>
      </template>
      <van-empty v-else description="当前无合法吃牌组合" />

      <div class="chow-panel__actions">
        <van-button
          round
          block
          type="primary"
          :loading="loading"
          :disabled="!selectedCombo"
          @click="handleConfirm"
        >
          确认吃牌
        </van-button>
      </div>
    </div>
  </van-popup>
</template>

<style scoped>
.chow-panel {
  padding: 16px;
}

.chow-panel__title {
  text-align: center;
  font-weight: bold;
  margin-bottom: 12px;
}

.chow-panel__target {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.chow-panel__label {
  font-size: 0.875rem;
  margin-bottom: 8px;
  display: block;
}

.chow-panel__tile {
  width: 36px;
  height: 50px;
  border-radius: 3px;
}

.chow-panel__combos {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 8px;
}

.chow-panel__combo {
  display: flex;
  gap: 4px;
  padding: 6px 8px;
  border: 2px solid var(--van-border-color);
  border-radius: 8px;
  background: var(--van-background);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}

.chow-panel__combo--selected {
  border-color: var(--van-primary-color);
  background: var(--van-primary-color-light);
}

.chow-panel__actions {
  margin-top: 16px;
}
</style>
