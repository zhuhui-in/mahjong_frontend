<script setup lang="ts">
import { computed } from 'vue';
import { store } from '@/store';

const statusLabel = computed(() => {
  const map: Record<string, string> = {
    waiting: '等待中',
    playing: '游戏中',
    ended: '已结束',
    dissolved: '已解散',
  };
  return store.room.roomStatus ? (map[store.room.roomStatus] ?? store.room.roomStatus) : '-';
});
</script>

<template>
  <van-cell-group inset>
    <van-cell title="房间号" :value="store.room.roomId ?? '-'" />
    <van-cell
      title="人数"
      :value="`${store.room.currentPlayerCount} / ${store.room.maxPlayerCount}`"
    />
    <van-cell title="状态">
      <template #value>
        <van-tag :type="store.room.roomStatus === 'waiting' ? 'primary' : 'default'">
          {{ statusLabel }}
        </van-tag>
      </template>
    </van-cell>
  </van-cell-group>
</template>
