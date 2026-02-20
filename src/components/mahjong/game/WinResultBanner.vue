<script setup lang="ts">
import { computed } from 'vue';
import { store } from '@/store';

const settlement = computed(() => store.game.settlement);

const winPlayerName = computed(() => {
  if (!settlement.value) return '';
  const pid = settlement.value.win_player_id;
  if (pid === store.player.playerId) return store.player.playerName ?? pid;
  return store.game.otherPlayers.find((p) => p.player_id === pid)?.player_name ?? pid;
});

const dianPaoName = computed(() => {
  if (!settlement.value?.dian_pao_player_id) return null;
  const pid = settlement.value.dian_pao_player_id;
  if (pid === store.player.playerId) return store.player.playerName ?? pid;
  return store.game.otherPlayers.find((p) => p.player_id === pid)?.player_name ?? pid;
});

const winTypeLabel = computed(() => {
  if (!settlement.value) return '';
  return settlement.value.win_type === 'zi_mo' ? '自摸' : '点炮';
});
</script>

<template>
  <van-overlay :show="store.game.gameStatus === 'ended' && !!settlement" z-index="100">
    <div class="win-banner">
      <van-cell-group inset>
        <van-cell>
          <template #title>
            <span class="win-banner__title">🀄 胡牌！</span>
          </template>
        </van-cell>
        <van-cell title="胡牌玩家" :value="winPlayerName" />
        <van-cell title="胡牌方式" :value="winTypeLabel" />
        <van-cell v-if="dianPaoName" title="点炮玩家" :value="dianPaoName" />
        <van-cell v-if="settlement" title="番数" :value="`${settlement.fan_shu}番`" />
        <van-cell v-if="settlement" title="牌型" :value="settlement.pai_xing" />
      </van-cell-group>
    </div>
  </van-overlay>
</template>

<style scoped>
.win-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.win-banner__title {
  font-size: 1.5rem;
  font-weight: bold;
}
</style>
