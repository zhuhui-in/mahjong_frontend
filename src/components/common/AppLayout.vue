<script setup lang="ts">
defineProps<{
  title?: string;
}>();
</script>

<template>
  <div class="app-layout">
    <van-nav-bar v-if="title" :title="title" />
    <div class="app-layout__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding-bottom: env(safe-area-inset-bottom);
}

.app-layout__body {
  flex: 1;
  overflow-y: auto;
}
</style>
