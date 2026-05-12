<template>
  <div class="matches-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>赛事信息管理</span>
          <el-button type="primary" @click="handleAdd">新增赛事</el-button>
        </div>
      </template>
      <el-table :data="matches" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="赛事名称" />
        <el-table-column prop="match_time" label="比赛时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.match_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="location" label="地点" />
        <el-table-column prop="match_type" label="类型" width="80" />
        <el-table-column prop="team_quota" label="队伍名额" width="100" />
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑赛事' : '新增赛事'" width="500">
      <el-form :model="form" label-width="100px">
        <el-form-item label="赛事名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="比赛时间">
          <el-date-picker v-model="form.match_time" type="datetime" placeholder="选择时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="比赛地点">
          <el-input v-model="form.location" />
        </el-form-item>
        <el-form-item label="赛事类型">
          <el-select v-model="form.match_type" placeholder="选择类型" style="width: 100%">
            <el-option label="足球" value="足球" />
            <el-option label="篮球" value="篮球" />
            <el-option label="排球" value="排球" />
            <el-option label="乒乓球" value="乒乓球" />
          </el-select>
        </el-form-item>
        <el-form-item label="队伍名额">
          <el-input-number v-model="form.team_quota" :min="2" :max="64" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="待开始" value="pending" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已结束" value="completed" />
          </el-select>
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
import { matchApi } from '../api'

const matches = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const form = ref({
  name: '',
  match_time: '',
  location: '',
  match_type: '',
  team_quota: 8,
  status: 'pending'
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
  } catch (error) {
    ElMessage.error('加载失败')
  }
}

const handleAdd = () => {
  isEdit.value = false
  form.value = { name: '', match_time: '', location: '', match_type: '', team_quota: 8, status: 'pending' }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  form.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    if (isEdit.value) {
      await matchApi.update(form.value.id, form.value)
      ElMessage.success('更新成功')
    } else {
      await matchApi.create(form.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadMatches()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定删除该赛事?', '提示', { type: 'warning' })
    await matchApi.delete(row.id)
    ElMessage.success('删除成功')
    loadMatches()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('删除失败')
  }
}

onMounted(() => {
  loadMatches()
})
</script>

<style scoped>
.matches-view {
  max-width: 1200px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
