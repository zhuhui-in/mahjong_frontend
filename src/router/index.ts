import { createRouter, createWebHistory } from 'vue-router';
import { store } from '@/store';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'Home', component: () => import('../views/HomeView.vue') },
    {
      path: '/room/:roomId',
      name: 'RoomWait',
      component: () => import('../views/RoomWaitView.vue'),
    },
    {
      path: '/game/:gameId',
      name: 'Game',
      component: () => import('../views/GameView.vue'),
    },
    {
      path: '/settlement/:gameId',
      name: 'Settlement',
      component: () => import('../views/SettlementView.vue'),
    },
    {
      path: '/error',
      name: 'Error',
      component: () => import('../views/ErrorView.vue'),
    },
  ],
});

const GUARDED_ROUTES = ['RoomWait', 'Game', 'Settlement'];

router.beforeEach((to, _from, next) => {
  if (GUARDED_ROUTES.includes(to.name as string) && !store.player.playerId) {
    next({ name: 'Home' });
  } else {
    next();
  }
});

export default router;
