<script setup lang="ts">
import { store } from '@/store';
</script>

<template>
  <van-cell-group inset title="玩家列表">
    <van-cell
      v-for="p in store.room.players"
      :key="p.player_id"
      :title="p.player_name"
      :label="p.player_id"
    >
      <template #value>
        <van-tag :type="p.is_ready ? 'success' : 'default'">
          {{ p.is_ready ? '已准备' : '未准备' }}
        </van-tag>
        <van-tag
          v-if="p.player_id === store.room.hostId"
          type="warning"
          style="margin-left: 4px"
        >
          房主
        </van-tag>
        <van-tag
          v-if="p.player_id === store.player.playerId"
          type="primary"
          style="margin-left: 4px"
        >
          我
        </van-tag>
      </template>
    </van-cell>
    <van-empty v-if="store.room.players.length === 0" description="暂无玩家" />
  </van-cell-group>
</template>
