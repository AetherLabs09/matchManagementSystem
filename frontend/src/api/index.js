import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
})

export const matchApi = {
  list: () => api.get('/matches'),
  get: (id) => api.get(`/matches/${id}`),
  create: (data) => api.post('/matches', data),
  update: (id, data) => api.put(`/matches/${id}`, data),
  delete: (id) => api.delete(`/matches/${id}`)
}

export const teamApi = {
  list: () => api.get('/teams'),
  get: (id) => api.get(`/teams/${id}`),
  create: (data) => api.post('/teams', data),
  update: (id, data) => api.put(`/teams/${id}`, data),
  delete: (id) => api.delete(`/teams/${id}`),
  approve: (id, approved) => api.put(`/teams/${id}/approve`, { approved })
}

export const playerApi = {
  list: (teamId) => api.get('/players', { params: { team_id: teamId } }),
  get: (id) => api.get(`/players/${id}`),
  create: (data) => api.post('/players', data),
  update: (id, data) => api.put(`/players/${id}`, data),
  delete: (id) => api.delete(`/players/${id}`)
}

export const scheduleApi = {
  list: (matchId) => api.get('/schedules', { params: { match_id: matchId } }),
  get: (id) => api.get(`/schedules/${id}`),
  create: (data) => api.post('/schedules', data),
  update: (id, data) => api.put(`/schedules/${id}`, data),
  delete: (id) => api.delete(`/schedules/${id}`),
  autoGenerate: (matchId) => api.post('/schedules/auto-generate', { match_id: matchId })
}

export const scoreApi = {
  list: (scheduleId) => api.get('/scores', { params: { schedule_id: scheduleId } }),
  record: (data) => api.post('/scores/record', data),
  addGoal: (data) => api.post('/scores/goal', data),
  getStandings: (matchId) => api.get(`/scores/standings/${matchId}`),
  getPlayerStats: (matchId) => api.get(`/scores/player-stats/${matchId}`)
}

export default api
