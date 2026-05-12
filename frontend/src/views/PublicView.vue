<template>
  <div class="public-view">
    <el-card style="margin-bottom: 20px">
      <template #header>
        <span>数据查询公示</span>
      </template>
      <el-select v-model="selectedMatch" placeholder="选择赛事" style="width: 200px; margin-bottom: 20px" @change="loadData">
        <el-option v-for="m in matches" :key="m.id" :label="m.name" :value="m.id" />
      </el-select>
    </el-card>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>赛程表</span>
          </template>
          <el-table :data="schedules" stripe max-height="400">
            <el-table-column prop="team1_name" label="主队" />
            <el-table-column label="比分" width="80">
              <template #default="{ row }">
                {{ row.team1_score }} : {{ row.team2_score }}
              </template>
            </el-table-column>
            <el-table-column prop="team2_name" label="客队" />
            <el-table-column prop="venue" label="场地" width="80" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>积分榜</span>
          </template>
          <el-table :data="standings" stripe max-height="400">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="team_name" label="球队" />
            <el-table-column prop="wins" label="胜" width="50" />
            <el-table-column prop="draws" label="平" width="50" />
            <el-table-column prop="losses" label="负" width="50" />
            <el-table-column prop="points" label="积分" width="60" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px">
      <template #header>
        <span>射手榜</span>
      </template>
      <el-table :data="playerStats" stripe>
        <el-table-column type="index" label="排名" width="60" />
        <el-table-column prop="name" label="球员" />
        <el-table-column prop="team_name" label="球队" />
        <el-table-column prop="number" label="号码" width="80" />
        <el-table-column prop="goals" label="进球数" width="100" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { matchApi, scheduleApi, scoreApi } from '../api'

const matches = ref([])
const schedules = ref([])
const standings = ref([])
const playerStats = ref([])
const selectedMatch = ref('')

const loadMatches = async () => {
  try {
    const res = await matchApi.list()
    matches.value = res.data.data
    if (matches.value.length > 0) {
      selectedMatch.value = matches.value[0].id
      loadData()
    }
  } catch (error) {
    ElMessage.error('加载赛事失败')
  }
}

const loadData = async () => {
  if (!selectedMatch.value) return
  try {
    const scheduleRes = await scheduleApi.list(selectedMatch.value)
    schedules.value = scheduleRes.data.data
    const standingsRes = await scoreApi.getStandings(selectedMatch.value)
    standings.value = standingsRes.data.data
    const statsRes = await scoreApi.getPlayerStats(selectedMatch.value)
    playerStats.value = statsRes.data.data
  } catch (error) {
    ElMessage.error('加载数据失败')
  }
}

onMounted(() => {
  loadMatches()
})
</script>

<style scoped>
.public-view {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
