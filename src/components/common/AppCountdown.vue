<script setup lang="ts">
defineProps<{
  /** Remaining time in milliseconds */
  time: number;
}>();

const emit = defineEmits<{
  (e: 'finish'): void;
}>();
</script>

<template>
  <van-count-down :time="time" class="app-countdown" @finish="emit('finish')" />
</template>

<style scoped>
.app-countdown {
  display: inline-block;
  font-size: 1rem;
  font-weight: bold;
  color: var(--van-danger-color);
}
</style>
