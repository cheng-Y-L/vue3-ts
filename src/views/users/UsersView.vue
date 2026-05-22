<template>
  <div class="users-page">
    <el-card>
      <div class="toolbar">
        <el-input
          v-model="keyword"
          placeholder="搜索用户名 / 邮箱"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @clear="handleSearch"
          @keyup.enter="handleSearch"
        />
        <el-select v-model="statusFilter" placeholder="状态" clearable style="width: 120px">
          <el-option label="正常" value="active" />
          <el-option label="禁用" value="disabled" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增用户</el-button>
      </div>

      <el-table :data="filteredList" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="role" label="角色" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="small">
              {{ row.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="注册时间" width="180" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        class="pagination"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="480px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" style="width: 100%">
            <el-option label="管理员" value="管理员" />
            <el-option label="运营" value="运营" />
            <el-option label="普通用户" value="普通用户" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="active">正常</el-radio>
            <el-radio value="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Search, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'

interface UserRow {
  id: number
  username: string
  email: string
  role: string
  status: 'active' | 'disabled'
  createdAt: string
}

const loading = ref(false)
const keyword = ref('')
const statusFilter = ref('')
const page = ref(1)
const pageSize = ref(10)
const dialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const formRef = ref<FormInstance>()
const editingId = ref<number | null>(null)

const list = ref<UserRow[]>([
  { id: 1, username: 'admin', email: 'admin@example.com', role: '管理员', status: 'active', createdAt: '2024-01-15 10:00' },
  { id: 2, username: 'zhangsan', email: 'zhang@example.com', role: '运营', status: 'active', createdAt: '2024-02-20 14:30' },
  { id: 3, username: 'lisi', email: 'li@example.com', role: '普通用户', status: 'active', createdAt: '2024-03-10 09:15' },
  { id: 4, username: 'wangwu', email: 'wang@example.com', role: '普通用户', status: 'disabled', createdAt: '2024-04-05 16:45' },
  { id: 5, username: 'zhaoliu', email: 'zhao@example.com', role: '普通用户', status: 'active', createdAt: '2024-05-01 11:20' },
])

const form = reactive({
  username: '',
  email: '',
  role: '普通用户',
  status: 'active' as 'active' | 'disabled',
})

const formRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' },
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
}

const filteredList = computed(() => {
  let result = list.value
  if (keyword.value) {
    const kw = keyword.value.toLowerCase()
    result = result.filter(
      (u) => u.username.toLowerCase().includes(kw) || u.email.toLowerCase().includes(kw),
    )
  }
  if (statusFilter.value) {
    result = result.filter((u) => u.status === statusFilter.value)
  }
  return result
})

const total = computed(() => filteredList.value.length)

function handleSearch() {
  page.value = 1
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增用户'
  Object.assign(form, { username: '', email: '', role: '普通用户', status: 'active' })
  dialogVisible.value = true
}

function handleEdit(row: UserRow) {
  editingId.value = row.id
  dialogTitle.value = '编辑用户'
  Object.assign(form, { username: row.username, email: row.email, role: row.role, status: row.status })
  dialogVisible.value = true
}

async function handleSave() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  if (editingId.value) {
    const item = list.value.find((u) => u.id === editingId.value)
    if (item) Object.assign(item, form)
    ElMessage.success('更新成功')
  } else {
    list.value.unshift({
      id: Date.now(),
      ...form,
      createdAt: new Date().toLocaleString('zh-CN'),
    })
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
}

async function handleDelete(row: UserRow) {
  await ElMessageBox.confirm(`确定删除用户「${row.username}」？`, '提示', { type: 'warning' })
  list.value = list.value.filter((u) => u.id !== row.id)
  ElMessage.success('删除成功')
}
</script>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}
</style>
