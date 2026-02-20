<script setup lang="ts">
import { computed } from 'vue';
import { store } from '@/store';

const settlement = computed(() => store.game.settlement);

function playerName(playerId: string): string {
  if (playerId === store.player.playerId) return `${store.player.playerName ?? playerId}（我）`;
  return (
    store.game.otherPlayers.find((p) => p.player_id === playerId)?.player_name ??
    store.room.players.find((p) => p.player_id === playerId)?.player_name ??
    playerId
  );
}

function finalScore(playerId: string): number | null {
  if (!settlement.value) return null;
  return settlement.value.final_score.find((f) => f.player_id === playerId)?.score ?? null;
}
</script>

<template>
  <van-cell-group inset title="分数变化">
    <van-empty v-if="!settlement" description="暂无数据" />
    <van-cell
      v-for="item in settlement?.score_change ?? []"
      :key="item.player_id"
      :title="playerName(item.player_id)"
      :label="`最终分数：${finalScore(item.player_id) ?? '-'}`"
    >
      <template #value>
        <span :style="{ color: item.delta >= 0 ? 'var(--van-success-color)' : 'var(--van-danger-color)' }">
          {{ item.delta >= 0 ? `+${item.delta}` : item.delta }}
        </span>
      </template>
    </van-cell>
  </van-cell-group>
</template>
