<template>
  <AuthLayout subtitle="欢迎登录管理后台">
    <el-form ref="formRef" :model="form" :rules="rules" size="large" @submit.prevent="handleLogin">
      <el-form-item prop="username">
        <el-input v-model="form.username" placeholder="用户名" :prefix-icon="User" />
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="密码"
          show-password
          :prefix-icon="Lock"
          @keyup.enter="handleLogin"
        />
      </el-form-item>
      <el-form-item prop="role">
        <el-select v-model="form.role" placeholder="选择登录角色" style="width: 100%" @change="onRoleChange">
          <el-option
            v-for="item in roleOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <p class="role-hint">{{ currentRoleDesc }}</p>

      <div class="form-extra">
        <el-checkbox v-model="form.remember">记住我</el-checkbox>
        <router-link to="/forgot-password" class="link">忘记密码？</router-link>
      </div>

      <el-form-item>
        <el-button type="primary" class="submit-btn" :loading="loading" @click="handleLogin">
          登 录
        </el-button>
      </el-form-item>

      <div class="demo-section">
        <p class="demo-title">演示账号（点击快速填入）</p>
        <div class="demo-accounts">
          <el-tag
            v-for="account in demoAccounts"
            :key="account.username"
            :type="form.username === account.username ? 'primary' : 'info'"
            class="demo-tag"
            effect="plain"
            @click="fillDemoAccount(account)"
          >
            {{ account.label }}
          </el-tag>
        </div>
      </div>

      <div class="form-footer">
        还没有账号？
        <router-link to="/register" class="link">立即注册</router-link>
      </div>
    </el-form>
  </AuthLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { User, Lock } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { UserRole } from '@/types/router'
import AuthLayout from '@/components/layout/AuthLayout.vue'
import { useUserStore } from '@/stores/user'
import { demoAccounts, roleOptions } from './login.data'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: 'admin',
  password: '123456',
  role: 'admin' as UserRole,
  remember: true,
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
  role: [{ required: true, message: '请选择登录角色', trigger: 'change' }],
}

const currentRoleDesc = computed(() => {
  const account = demoAccounts.find((a) => a.role === form.role)
  return account?.desc ?? '请选择角色'
})

function fillDemoAccount(account: (typeof demoAccounts)[number]) {
  form.username = account.username
  form.password = account.password
  form.role = account.role
}

function onRoleChange(role: UserRole) {
  const account = demoAccounts.find((a) => a.role === role)
  if (account) {
    form.username = account.username
    form.password = account.password
  }
}

async function handleLogin() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await new Promise((r) => setTimeout(r, 600))
    userStore.login(form.username, form.password, form.role)
    const roleLabel = roleOptions.find((r) => r.value === form.role)?.label ?? form.role
    ElMessage.success(`登录成功，当前角色：${roleLabel}`)
    const redirect = (route.query.redirect as string) || '/dashboard'
    router.push(redirect)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-extra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.role-hint {
  margin: -8px 0 12px;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}

.submit-btn {
  width: 100%;
}

.demo-section {
  margin: 16px 0;
  padding-top: 16px;
  border-top: 1px dashed #e4e7ed;
}

.demo-title {
  margin: 0 0 10px;
  font-size: 12px;
  color: #909399;
}

.demo-accounts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.demo-tag {
  cursor: pointer;
}

.form-footer {
  text-align: center;
  font-size: 14px;
  color: #909399;
}

.link {
  color: var(--el-color-primary);
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

</style>
