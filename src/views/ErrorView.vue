<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import AppLayout from '@/components/common/AppLayout.vue';

const route = useRoute();
const router = useRouter();
const message = route.query.message as string | undefined;
const code = route.query.code as string | undefined;
</script>

<template>
  <AppLayout title="发生错误">
    <div class="error-view">
      <van-empty image="error" :description="message ?? '发生了未知错误'">
        <template #bottom>
          <p v-if="code" class="error-view__code">错误码：{{ code }}</p>
          <van-button round type="primary" @click="router.push('/')">
            返回首页
          </van-button>
        </template>
      </van-empty>
    </div>
  </AppLayout>
</template>

<style scoped>
.error-view {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.error-view__code {
  font-size: 0.75rem;
  color: var(--van-text-color-2);
  margin-bottom: 8px;
  text-align: center;
}
</style>
