<template>
  <div class="teams-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>参赛队伍管理</span>
          <el-button type="primary" @click="handleAdd">新增球队</el-button>
        </div>
      </template>
      <el-table :data="teams" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="球队名称" />
        <el-table-column prop="coach" label="教练" />
        <el-table-column prop="contact" label="联系方式" />
        <el-table-column prop="group_name" label="分组" width="80" />
        <el-table-column prop="approved" label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.approved ? 'success' : 'warning'">
              {{ row.approved ? '已通过' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280">
          <template #default="{ row }">
            <el-button size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button size="small" type="success" v-if="!row.approved" @click="handleApprove(row, 1)">通过</el-button>
            <el-button size="small" type="warning" v-if="!row.approved" @click="handleApprove(row, 0)">拒绝</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑球队' : '新增球队'" width="500">
      <el-form :model="form" label-width="100px">
        <el-form-item label="球队名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="教练">
          <el-input v-model="form.coach" />
        </el-form-item>
        <el-form-item label="联系方式">
          <el-input v-model="form.contact" />
        </el-form-item>
        <el-form-item label="所属赛事">
          <el-select v-model="form.match_id" placeholder="选择赛事" style="width: 100%">
            <el-option v-for="m in matches" :key="m.id" :label="m.name" :value="m.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="分组">
          <el-input v-model="form.group_name" placeholder="如: A组" />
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
import { teamApi, matchApi } from '../api'

const teams = ref([])
const matches = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const form = ref({ name: '', coach: '', contact: '', match_id: '', group_name: '' })

const loadTeams = async () => {
  try {
    const res = await teamApi.list()
    teams.value = res.data.data
  } catch (error) {
    ElMessage.error('加载失败')
  }
}

const loadMatches = async () => {
  try {
    const res = await matchApi.list()
    matches.value = res.data.data
  } catch (error) {
    ElMessage.error('加载赛事失败')
  }
}

const handleAdd = () => {
  isEdit.value = false
  form.value = { name: '', coach: '', contact: '', match_id: '', group_name: '' }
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
      await teamApi.update(form.value.id, form.value)
      ElMessage.success('更新成功')
    } else {
      await teamApi.create(form.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadTeams()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleApprove = async (row, approved) => {
  try {
    await teamApi.approve(row.id, approved)
    ElMessage.success(approved ? '审核通过' : '审核拒绝')
    loadTeams()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定删除该球队?', '提示', { type: 'warning' })
    await teamApi.delete(row.id)
    ElMessage.success('删除成功')
    loadTeams()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('删除失败')
  }
}

onMounted(() => {
  loadTeams()
  loadMatches()
})
</script>

<style scoped>
.teams-view {
  max-width: 1200px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
