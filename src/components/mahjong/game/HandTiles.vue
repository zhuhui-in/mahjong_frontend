<script setup lang="ts">
import { ref, computed } from 'vue';
import { store } from '@/store';
import { getTileImagePath, sortTiles } from '@/utils/tile';
import type { TileCode } from '@/types';

const emit = defineEmits<{
  (e: 'discard', tile: string): void;
}>();

const selectedTile = ref<string | null>(null);

const sortedTiles = computed(() => sortTiles([...store.game.handTiles] as TileCode[]));

function handleTileTap(tile: string): void {
  if (selectedTile.value === tile) {
    // Second tap on same tile — attempt discard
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
      v-for="(tile, idx) in sortedTiles"
      :key="`${tile}-${idx}`"
      :src="getTileImagePath(tile as TileCode)"
      :alt="tile"
      class="hand-tiles__tile"
      :class="{ 'hand-tiles__tile--selected': selectedTile === tile }"
      @click="handleTileTap(tile)"
    />
  </div>
</template>

<style scoped>
.hand-tiles {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 8px 16px;
  justify-content: center;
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
</style>
