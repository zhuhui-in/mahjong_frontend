<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import AppLayout from '@/components/common/AppLayout.vue';
import SettlementSummary from '@/components/mahjong/settlement/SettlementSummary.vue';
import ScoreChanges from '@/components/mahjong/settlement/ScoreChanges.vue';
import RoundActions from '@/components/mahjong/settlement/RoundActions.vue';
import { getSettlement } from '@/api/game';
import { store } from '@/store';
import { parseApiError } from '@/utils/error';
import { Popup } from '@/utils/popup';

const route = useRoute();
const loading = ref(false);

onMounted(async () => {
  // If settlement already cached in store, skip fetch
  if (store.game.settlement) return;

  const gameId = route.params.gameId as string;
  if (!gameId) return;

  loading.value = true;
  try {
    const result = await getSettlement(gameId);
    if (result.code === 0 && result.data?.settlement) {
      store.game.setSettlement(result.data.settlement as import('@/store/types').SettlementPayload);
    } else if (result.code !== 0) {
      Popup.showDialog({ title: '结算', message: result.msg || '获取结算信息失败' });
    }
  } catch (err) {
    Popup.showDialog({ message: parseApiError(err).msg });
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <AppLayout title="本局结算">
    <van-loading v-if="loading" class="settlement-view__loading" />
    <template v-else>
      <SettlementSummary />
      <ScoreChanges />
      <RoundActions />
    </template>
  </AppLayout>
</template>

<style scoped>
.settlement-view__loading {
  display: flex;
  justify-content: center;
  padding: 48px;
}
</style>
