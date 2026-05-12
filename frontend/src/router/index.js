import { createRouter, createWebHistory } from 'vue-router'
import MatchesView from '../views/MatchesView.vue'
import TeamsView from '../views/TeamsView.vue'
import SchedulesView from '../views/SchedulesView.vue'
import ScoresView from '../views/ScoresView.vue'
import PublicView from '../views/PublicView.vue'

const routes = [
  { path: '/', redirect: '/matches' },
  { path: '/matches', name: 'Matches', component: MatchesView },
  { path: '/teams', name: 'Teams', component: TeamsView },
  { path: '/schedules', name: 'Schedules', component: SchedulesView },
  { path: '/scores', name: 'Scores', component: ScoresView },
  { path: '/public', name: 'Public', component: PublicView }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
