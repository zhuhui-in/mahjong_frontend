<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { joinRoom } from '@/api/room';
import { store } from '@/store';
import { Popup } from '@/utils/popup';
import { parseApiError } from '@/utils/error';

const router = useRouter();
const roomId = ref('');
const playerName = ref('');
const loading = ref(false);

async function handleJoin(): Promise<void> {
  const rid = roomId.value.trim();
  const name = playerName.value.trim();
  if (!rid) {
    Popup.showToast('请输入房间号', 'fail');
    return;
  }
  if (!name) {
    Popup.showToast('请输入昵称', 'fail');
    return;
  }
  loading.value = true;
  try {
    const result = await joinRoom(rid, name);
    if (result.code !== 0 || !result.data) {
      Popup.showToast(result.msg || '加入房间失败', 'fail');
      return;
    }
    const { player_id, room_info } = result.data;
    store.player.setSession(rid, player_id, name, false);
    store.room.setRoomInfo({
      room_id: room_info.room_id,
      current_player_count: room_info.current_player_count,
      max_player_count: room_info.max_player_count,
      players: room_info.players,
    });
    await router.push(`/room/${room_info.room_id}`);
  } catch (err) {
    Popup.showToast(parseApiError(err).msg, 'fail');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="room-join-form">
    <van-form @submit="handleJoin">
      <van-field
        v-model="roomId"
        name="roomId"
        label="房间号"
        placeholder="请输入房间号"
        :rules="[{ required: true, message: '请输入房间号' }]"
      />
      <van-field
        v-model="playerName"
        name="playerName"
        label="昵称"
        placeholder="请输入昵称"
        :rules="[{ required: true, message: '请输入昵称' }]"
        maxlength="12"
      />
      <div class="room-join-form__submit">
        <van-button
          round
          block
          type="primary"
          native-type="submit"
          :loading="loading"
        >
          加入房间
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<style scoped>
.room-join-form__submit {
  margin: 16px;
}
</style>
