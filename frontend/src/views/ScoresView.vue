<template>
  <div class="scores-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>比赛成绩录入</span>
          <el-select v-model="selectedMatch" placeholder="选择赛事" style="width: 200px" @change="loadSchedules">
            <el-option v-for="m in matches" :key="m.id" :label="m.name" :value="m.id" />
          </el-select>
        </div>
      </template>
      <el-table :data="schedules" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="team1_name" label="主队" />
        <el-table-column label="比分" width="120">
          <template #default="{ row }">
            <span>{{ row.team1_score }} : {{ row.team2_score }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="team2_name" label="客队" />
        <el-table-column prop="venue" label="场地" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="handleRecordScore(row)" :disabled="row.status === 'completed'">
              录入成绩
            </el-button>
            <el-button size="small" @click="handleViewGoals(row)">进球详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="scoreDialogVisible" title="录入比赛成绩" width="400">
      <el-form :model="scoreForm" label-width="80px">
        <el-form-item label="主队得分">
          <el-input-number v-model="scoreForm.team1_score" :min="0" />
        </el-form-item>
        <el-form-item label="客队得分">
          <el-input-number v-model="scoreForm.team2_score" :min="0" />
        </el-form-item>
        <el-form-item label="获胜方">
          <el-radio-group v-model="scoreForm.winner_id">
            <el-radio :label="currentSchedule.team1_id">{{ currentSchedule.team1_name }}</el-radio>
            <el-radio :label="currentSchedule.team2_id">{{ currentSchedule.team2_name }}</el-radio>
            <el-radio :label="0">平局</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="scoreDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitScore">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="goalDialogVisible" title="进球详情" width="600">
      <el-button type="primary" size="small" @click="handleAddGoal" style="margin-bottom: 15px">添加进球</el-button>
      <el-table :data="goals" stripe>
        <el-table-column prop="player_name" label="进球球员" />
        <el-table-column prop="team_name" label="所属球队" />
        <el-table-column prop="goal_time" label="进球时间(分钟)" />
      </el-table>
    </el-dialog>

    <el-dialog v-model="addGoalDialogVisible" title="添加进球" width="400">
      <el-form :model="goalForm" label-width="100px">
        <el-form-item label="进球球员">
          <el-select v-model="goalForm.player_id" placeholder="选择球员" style="width: 100%">
            <el-option v-for="p in players" :key="p.id" :label="`${p.name}(${p.number})`" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="进球时间">
          <el-input-number v-model="goalForm.goal_time" :min="1" :max="120" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addGoalDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitGoal">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { scoreApi, matchApi, scheduleApi, playerApi } from '../api'

const matches = ref([])
const schedules = ref([])
const goals = ref([])
const players = ref([])
const selectedMatch = ref('')
const scoreDialogVisible = ref(false)
const goalDialogVisible = ref(false)
const addGoalDialogVisible = ref(false)
const currentSchedule = ref({})
const scoreForm = ref({ team1_score: 0, team2_score: 0, winner_id: 0 })
const goalForm = ref({ player_id: '', goal_time: 1 })

const getStatusType = (status) => {
  const map = { pending: 'info', ongoing: 'warning', completed: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = { pending: '待开始', ongoing: '进行中', completed: '已结束' }
  return map[status] || status
}

const loadMatches = async () => {
  try {
    const res = await matchApi.list()
    matches.value = res.data.data
    if (matches.value.length > 0) {
      selectedMatch.value = matches.value[0].id
      loadSchedules()
    }
  } catch (error) {
    ElMessage.error('加载赛事失败')
  }
}

const loadSchedules = async () => {
  if (!selectedMatch.value) return
  try {
    const res = await scheduleApi.list(selectedMatch.value)
    schedules.value = res.data.data
  } catch (error) {
    ElMessage.error('加载失败')
  }
}

const handleRecordScore = (row) => {
  currentSchedule.value = row
  scoreForm.value = { team1_score: row.team1_score || 0, team2_score: row.team2_score || 0, winner_id: 0 }
  scoreDialogVisible.value = true
}

const handleSubmitScore = async () => {
  try {
    await scoreApi.record({ schedule_id: currentSchedule.value.id, ...scoreForm.value })
    ElMessage.success('成绩录入成功')
    scoreDialogVisible.value = false
    loadSchedules()
  } catch (error) {
    ElMessage.error('录入失败')
  }
}

const handleViewGoals = async (row) => {
  currentSchedule.value = row
  try {
    const res = await scoreApi.list(row.id)
    goals.value = res.data.data
    const playerRes = await playerApi.list()
    players.value = playerRes.data.data
    goalDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载失败')
  }
}

const handleAddGoal = () => {
  goalForm.value = { player_id: '', goal_time: 1 }
  addGoalDialogVisible.value = true
}

const handleSubmitGoal = async () => {
  try {
    const player = players.value.find(p => p.id === goalForm.value.player_id)
    await scoreApi.addGoal({
      schedule_id: currentSchedule.value.id,
      player_id: goalForm.value.player_id,
      team_id: player.team_id,
      goal_time: goalForm.value.goal_time
    })
    ElMessage.success('进球添加成功')
    addGoalDialogVisible.value = false
    const res = await scoreApi.list(currentSchedule.value.id)
    goals.value = res.data.data
  } catch (error) {
    ElMessage.error('添加失败')
  }
}

onMounted(() => {
  loadMatches()
})
</script>

<style scoped>
.scores-view {
  max-width: 1200px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
