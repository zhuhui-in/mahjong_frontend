<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { createRoom } from '@/api/room';
import { store } from '@/store';
import { Popup } from '@/utils/popup';
import { parseApiError } from '@/utils/error';

const router = useRouter();
const playerName = ref('');
const loading = ref(false);

async function handleCreate(): Promise<void> {
  const name = playerName.value.trim();
  if (!name) {
    Popup.showToast('请输入昵称', 'fail');
    return;
  }
  loading.value = true;
  try {
    const result = await createRoom(name);
    if (result.code !== 0 || !result.data) {
      Popup.showToast(result.msg || '创建房间失败', 'fail');
      return;
    }
    const { room_id, player_id, is_host } = result.data;
    store.player.setSession(room_id, player_id, name, is_host);
    store.room.setRoomInfo({ room_id });
    await router.push(`/room/${room_id}`);
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="room-create-form">
    <van-form @submit="handleCreate">
      <van-field
        v-model="playerName"
        name="playerName"
        label="昵称"
        placeholder="请输入昵称"
        :rules="[{ required: true, message: '请输入昵称' }]"
        maxlength="12"
      />
      <div class="room-create-form__submit">
        <van-button
          round
          block
          type="primary"
          native-type="submit"
          :loading="loading"
        >
          创建房间
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<style scoped>
.room-create-form__submit {
  margin: 16px;
}
</style>
