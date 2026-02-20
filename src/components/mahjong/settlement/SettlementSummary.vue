<script setup lang="ts">
import { computed } from 'vue';
import { store } from '@/store';

const settlement = computed(() => store.game.settlement);

const winPlayerName = computed(() => {
  if (!settlement.value) return '-';
  const pid = settlement.value.win_player_id;
  if (pid === store.player.playerId) return `${store.player.playerName ?? pid}（我）`;
  return store.game.otherPlayers.find((p) => p.player_id === pid)?.player_name ?? pid;
});

const winTypeLabel = computed(() => {
  if (!settlement.value) return '-';
  return settlement.value.win_type === 'zi_mo' ? '自摸' : '点炮';
});
</script>

<template>
  <van-cell-group inset title="本局结算">
    <van-empty v-if="!settlement" description="暂无结算数据" />
    <template v-else>
      <van-cell title="胡牌玩家" :value="winPlayerName" />
      <van-cell title="胡牌方式" :value="winTypeLabel" />
      <van-cell title="番数" :value="`${settlement.fan_shu} 番`" />
      <van-cell title="牌型" :value="settlement.pai_xing" />
    </template>
  </van-cell-group>
</template>
