<script setup lang="ts">
import { store } from '@/store';
import { getTileImagePath } from '@/utils/tile';
import type { TileCode } from '@/types';
</script>

<template>
  <div class="discard-pile">
    <p class="discard-pile__title">弃牌堆</p>
    <div class="discard-pile__tiles">
      <img
        v-for="(entry, idx) in store.game.discardedTiles"
        :key="idx"
        :src="getTileImagePath(entry.tile as TileCode)"
        :alt="entry.tile"
        class="discard-pile__tile"
        :class="{
          'discard-pile__tile--self': entry.player_id === store.player.playerId,
        }"
        :title="`${entry.tile} by ${entry.player_id}`"
      />
    </div>
    <van-empty v-if="store.game.discardedTiles.length === 0" description="暂无弃牌" />
  </div>
</template>

<style scoped>
.discard-pile {
  padding: 8px 16px;
}

.discard-pile__title {
  font-size: 0.75rem;
  color: var(--van-text-color-2);
  margin-bottom: 4px;
}

.discard-pile__tiles {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}

.discard-pile__tile {
  width: 28px;
  height: 40px;
  border-radius: 2px;
}

.discard-pile__tile--self {
  outline: 2px solid var(--van-primary-color);
}
</style>
