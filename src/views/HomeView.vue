<script setup lang="ts">
import AppLayout from '@/components/common/AppLayout.vue';
import RoomCreateForm from '@/components/mahjong/room/RoomCreateForm.vue';
import RoomJoinForm from '@/components/mahjong/room/RoomJoinForm.vue';
</script>

<template>
  <AppLayout>
    <div class="home-view">
      <div class="home-view__header">
        <h1 class="home-view__title">四人麻将</h1>
        <p class="home-view__subtitle">在线多人</p>
      </div>

      <van-tabs animated>
        <van-tab title="创建房间">
          <RoomCreateForm />
        </van-tab>
        <van-tab title="加入房间">
          <RoomJoinForm />
        </van-tab>
      </van-tabs>

      <div class="home-view__rules">
        <van-collapse>
          <van-collapse-item title="游戏规则" name="rules">
            <p>大众推倒胡规则：手牌组合为 4 组面子（顺子/刻子）+ 1 对将牌即可胡牌。</p>
            <p>4 人同桌，轮流摸打，支持吃碰杠胡。</p>
          </van-collapse-item>
        </van-collapse>
      </div>
    </div>
  </AppLayout>
</template>

<style scoped>
.home-view {
  padding: 0 0 24px;
}

.home-view__header {
  text-align: center;
  padding: 32px 16px 16px;
}

.home-view__title {
  font-size: 2rem;
  font-weight: bold;
  margin: 0;
}

.home-view__subtitle {
  color: var(--van-text-color-2);
  margin: 4px 0 0;
}

.home-view__rules {
  margin: 16px;
}
</style>
