<script setup lang="ts">
import { store } from '@/store';
import { getTileImagePath } from '@/utils/tile';
import type { TileCode } from '@/types';
import type { ShowTileEntryState } from '@/store/types';

const TYPE_LABEL: Record<string, string> = {
  chow: '吃',
  pong: '碰',
  ming_kong: '明杠',
  an_kong: '暗杠',
  bu_kong: '补杠',
};

function typeLabel(type: string): string {
  return TYPE_LABEL[type] ?? type;
}

interface PlayerShowTiles {
  player_id: string;
  player_name: string;
  show_tiles: ShowTileEntryState[];
}

function allPlayerShowTiles(): PlayerShowTiles[] {
  const result: PlayerShowTiles[] = [];
  if (store.game.showTiles.length > 0) {
    result.push({
      player_id: store.player.playerId ?? '',
      player_name: store.player.playerName ?? '我',
      show_tiles: store.game.showTiles,
    });
  }
  for (const op of store.game.otherPlayers) {
    if (op.show_tiles.length > 0) {
      result.push({
        player_id: op.player_id,
        player_name: op.player_name,
        show_tiles: op.show_tiles,
      });
    }
  }
  return result;
}
</script>

<template>
  <div class="show-tiles">
    <div
      v-for="player in allPlayerShowTiles()"
      :key="player.player_id"
      class="show-tiles__player"
    >
      <span class="show-tiles__player-name">{{ player.player_name }}</span>
      <div
        v-for="(group, gi) in player.show_tiles"
        :key="gi"
        class="show-tiles__group"
      >
        <van-tag type="primary">{{ typeLabel(group.type) }}</van-tag>
        <img
          v-for="(tile, ti) in group.tiles"
          :key="ti"
          :src="getTileImagePath(tile as TileCode)"
          :alt="tile"
          class="show-tiles__tile"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.show-tiles {
  padding: 8px 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.show-tiles__player {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.show-tiles__player-name {
  font-size: 0.7rem;
  color: var(--van-text-color-2);
}

.show-tiles__group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.show-tiles__tile {
  width: 24px;
  height: 34px;
}
</style>
