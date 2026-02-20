<script setup lang="ts">
import { ref, computed } from 'vue';
import { store } from '@/store';
import { getTileImagePath, sortTiles } from '@/utils/tile';
import type { TileCode } from '@/types';

const emit = defineEmits<{
  (e: 'discard', tile: string): void;
}>();

const selectedTile = ref<string | null>(null);

const drawnTile = computed(() => store.game.drawnTile);

const sortedTiles = computed(() => sortTiles([...store.game.handTiles] as TileCode[]));

// Regular tiles: all hand tiles with one occurrence of drawnTile removed so it
// can be rendered separately on the right.
const regularTiles = computed(() => {
  const dt = drawnTile.value;
  if (!dt) return sortedTiles.value;
  const idx = sortedTiles.value.indexOf(dt);
  if (idx === -1) return sortedTiles.value;
  const copy = [...sortedTiles.value];
  copy.splice(idx, 1);
  return copy;
});

function handleTileTap(tile: string): void {
  if (selectedTile.value === tile) {
    emit('discard', tile);
    selectedTile.value = null;
  } else {
    selectedTile.value = tile;
  }
}
</script>

<template>
  <div class="hand-tiles">
    <img
      v-for="(tile, idx) in regularTiles"
      :key="`${tile}-${idx}`"
      :src="getTileImagePath(tile as TileCode)"
      :alt="tile"
      class="hand-tiles__tile"
      :class="{ 'hand-tiles__tile--selected': selectedTile === tile }"
      @click="handleTileTap(tile)"
    />

    <!-- Drawn tile shown separately to the right of the main hand -->
    <template v-if="drawnTile">
      <div class="hand-tiles__separator" />
      <div class="hand-tiles__drawn-wrap">
        <span class="hand-tiles__drawn-label">摸</span>
        <img
          :src="getTileImagePath(drawnTile as TileCode)"
          :alt="drawnTile"
          class="hand-tiles__tile hand-tiles__tile--drawn"
          :class="{ 'hand-tiles__tile--selected': selectedTile === drawnTile }"
          @click="handleTileTap(drawnTile)"
        />
      </div>
    </template>
  </div>
</template>

<style scoped>
.hand-tiles {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 8px 16px;
  justify-content: center;
  align-items: flex-end;
}

.hand-tiles__tile {
  width: 40px;
  height: 56px;
  cursor: pointer;
  border-radius: 4px;
  border: 2px solid transparent;
  transition: transform 0.1s, border-color 0.1s;
}

.hand-tiles__tile--selected {
  border-color: var(--van-danger-color);
  transform: translateY(-8px);
}

.hand-tiles__separator {
  width: 2px;
  height: 48px;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 1px;
  align-self: center;
  margin: 0 4px;
  flex-shrink: 0;
}

.hand-tiles__drawn-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.hand-tiles__drawn-label {
  font-size: 10px;
  color: #ffd700;
  font-weight: bold;
  line-height: 1;
  letter-spacing: 0.05em;
}

.hand-tiles__tile--drawn {
  border-color: #ffd700;
  box-shadow: 0 0 8px 2px rgba(255, 215, 0, 0.7);
  animation: drawn-pulse 1.2s ease-in-out infinite;
}

@keyframes drawn-pulse {
  0%, 100% { box-shadow: 0 0 8px 2px rgba(255, 215, 0, 0.7); }
  50%       { box-shadow: 0 0 14px 5px rgba(255, 215, 0, 0.4); }
}
</style>
