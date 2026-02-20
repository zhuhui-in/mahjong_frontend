<script setup lang="ts">
import { computed } from 'vue';
import { store } from '@/store';

/**
 * Arrange up to 3 opponents in top / left / right positions relative to the
 * local player who sits at the bottom.
 *
 * Seat order (clockwise starting from self): self → right → top → left
 */
const positions = computed(() => {
  const others = store.game.otherPlayers;
  return {
    right: others[0] ?? null,
    top: others[1] ?? null,
    left: others[2] ?? null,
  };
});
</script>

<template>
  <div class="table-layout">
    <!-- Top opponent -->
    <div class="table-layout__seat table-layout__seat--top">
      <template v-if="positions.top">
        <van-tag type="primary">{{ positions.top.player_name }}</van-tag>
        <span class="table-layout__hand-count">{{ positions.top.hand_count }}张</span>
      </template>
      <van-tag v-else type="default">空位</van-tag>
    </div>

    <!-- Left opponent -->
    <div class="table-layout__seat table-layout__seat--left">
      <template v-if="positions.left">
        <van-tag type="primary">{{ positions.left.player_name }}</van-tag>
        <span class="table-layout__hand-count">{{ positions.left.hand_count }}张</span>
      </template>
      <van-tag v-else type="default">空位</van-tag>
    </div>

    <!-- Center: slot for DiscardPile / ShowTiles etc. -->
    <div class="table-layout__center">
      <slot />
    </div>

    <!-- Right opponent -->
    <div class="table-layout__seat table-layout__seat--right">
      <template v-if="positions.right">
        <van-tag type="primary">{{ positions.right.player_name }}</van-tag>
        <span class="table-layout__hand-count">{{ positions.right.hand_count }}张</span>
      </template>
      <van-tag v-else type="default">空位</van-tag>
    </div>

    <!-- Self label at bottom -->
    <div class="table-layout__seat table-layout__seat--bottom">
      <van-tag type="danger">{{ store.player.playerName ?? '我' }}</van-tag>
    </div>
  </div>
</template>

<style scoped>
.table-layout {
  position: relative;
  width: 100%;
  min-height: 260px;
  display: grid;
  grid-template-columns: 80px 1fr 80px;
  grid-template-rows: 60px 1fr 60px;
  grid-template-areas:
    '. top .'
    'left center right'
    '. bottom .';
  gap: 4px;
  padding: 8px;
}

.table-layout__seat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.table-layout__seat--top { grid-area: top; }
.table-layout__seat--left { grid-area: left; }
.table-layout__seat--right { grid-area: right; }
.table-layout__seat--bottom { grid-area: bottom; }
.table-layout__center { grid-area: center; }

.table-layout__hand-count {
  font-size: 0.7rem;
  color: var(--van-text-color-2);
}
</style>
