<template>
  <div class="schedules-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>赛程对阵管理</span>
          <div>
            <el-select v-model="selectedMatch" placeholder="选择赛事" style="width: 200px; margin-right: 10px" @change="loadSchedules">
              <el-option v-for="m in matches" :key="m.id" :label="m.name" :value="m.id" />
            </el-select>
            <el-button type="success" @click="handleAutoGenerate">自动生成</el-button>
            <el-button type="primary" @click="handleAdd">新增赛程</el-button>
          </div>
        </div>
      </template>
      <el-table :data="schedules" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="team1_name" label="主队" />
        <el-table-column prop="team2_name" label="客队" />
        <el-table-column prop="match_time" label="比赛时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.match_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="venue" label="场地" />
        <el-table-column prop="round_name" label="轮次" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑赛程' : '新增赛程'" width="500">
      <el-form :model="form" label-width="100px">
        <el-form-item label="主队">
          <el-select v-model="form.team1_id" placeholder="选择主队" style="width: 100%">
            <el-option v-for="t in teams" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="客队">
          <el-select v-model="form.team2_id" placeholder="选择客队" style="width: 100%">
            <el-option v-for="t in teams" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="比赛时间">
          <el-date-picker v-model="form.match_time" type="datetime" placeholder="选择时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="比赛场地">
          <el-input v-model="form.venue" />
        </el-form-item>
        <el-form-item label="轮次">
          <el-input-number v-model="form.round_number" :min="1" />
        </el-form-item>
        <el-form-item label="轮次名称">
          <el-input v-model="form.round_name" placeholder="如: 小组赛、半决赛" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { scheduleApi, matchApi, teamApi } from '../api'

const schedules = ref([])
const matches = ref([])
const teams = ref([])
const selectedMatch = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const form = ref({
  team1_id: '',
  team2_id: '',
  match_time: '',
  venue: '',
  round_number: 1,
  round_name: '小组赛'
})

const formatTime = (time) => {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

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
    const teamRes = await teamApi.list()
    teams.value = teamRes.data.data.filter(t => t.match_id === selectedMatch.value)
  } catch (error) {
    ElMessage.error('加载失败')
  }
}

const handleAutoGenerate = async () => {
  if (!selectedMatch.value) {
    ElMessage.warning('请先选择赛事')
    return
  }
  try {
    await ElMessageBox.confirm('确定自动生成赛程? 这将清空现有赛程', '提示', { type: 'warning' })
    const res = await scheduleApi.autoGenerate(selectedMatch.value)
    ElMessage.success(`生成 ${res.data.data.count} 场比赛`)
    loadSchedules()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('生成失败')
  }
}

const handleAdd = () => {
  isEdit.value = false
  form.value = { team1_id: '', team2_id: '', match_time: '', venue: '', round_number: 1, round_name: '小组赛' }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  form.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    const data = { ...form.value, match_id: selectedMatch.value }
    if (isEdit.value) {
      await scheduleApi.update(form.value.id, data)
      ElMessage.success('更新成功')
    } else {
      await scheduleApi.create(data)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadSchedules()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定删除该赛程?', '提示', { type: 'warning' })
    await scheduleApi.delete(row.id)
    ElMessage.success('删除成功')
    loadSchedules()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('删除失败')
  }
}

onMounted(() => {
  loadMatches()
})
</script>

<style scoped>
.schedules-view {
  max-width: 1200px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
