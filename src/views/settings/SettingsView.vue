<template>
  <div class="settings-page">
    <el-row :gutter="20">
      <el-col :xs="24" :lg="16">
        <el-card>
          <template #header><span>基本设置</span></template>
          <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
            <el-form-item label="系统名称" prop="siteName">
              <el-input v-model="form.siteName" />
            </el-form-item>
            <el-form-item label="系统 Logo">
              <el-upload action="#" :auto-upload="false" :show-file-list="false">
                <el-button>上传 Logo</el-button>
              </el-upload>
            </el-form-item>
            <el-form-item label="联系邮箱" prop="contactEmail">
              <el-input v-model="form.contactEmail" />
            </el-form-item>
            <el-form-item label="备案号">
              <el-input v-model="form.icp" placeholder="京ICP备xxxxxxxx号" />
            </el-form-item>
            <el-form-item label="系统描述">
              <el-input v-model="form.description" type="textarea" :rows="3" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSave">保存设置</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="mt-20">
          <template #header><span>通知设置</span></template>
          <el-form label-width="140px">
            <el-form-item label="新订单通知">
              <el-switch v-model="notify.newOrder" />
            </el-form-item>
            <el-form-item label="用户注册通知">
              <el-switch v-model="notify.userRegister" />
            </el-form-item>
            <el-form-item label="系统异常告警">
              <el-switch v-model="notify.systemAlert" />
            </el-form-item>
            <el-form-item label="邮件通知">
              <el-switch v-model="notify.email" />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="8">
        <el-card>
          <template #header><span>安全设置</span></template>
          <el-form label-width="100px">
            <el-form-item label="登录验证">
              <el-switch v-model="security.twoFactor" />
            </el-form-item>
            <el-form-item label="会话超时">
              <el-select v-model="security.sessionTimeout" style="width: 100%">
                <el-option label="30 分钟" :value="30" />
                <el-option label="1 小时" :value="60" />
                <el-option label="2 小时" :value="120" />
                <el-option label="8 小时" :value="480" />
              </el-select>
            </el-form-item>
            <el-form-item label="密码策略">
              <el-checkbox-group v-model="security.passwordPolicy">
                <el-checkbox value="uppercase">包含大写字母</el-checkbox>
                <el-checkbox value="number">包含数字</el-checkbox>
                <el-checkbox value="special">包含特殊字符</el-checkbox>
                <el-checkbox value="min8">最少 8 位</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="mt-20">
          <template #header><span>修改密码</span></template>
          <el-form ref="pwdRef" :model="pwdForm" :rules="pwdRules" label-width="100px">
            <el-form-item label="当前密码" prop="oldPassword">
              <el-input v-model="pwdForm.oldPassword" type="password" show-password />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input v-model="pwdForm.newPassword" type="password" show-password />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input v-model="pwdForm.confirmPassword" type="password" show-password />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleChangePassword">修改密码</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

const formRef = ref<FormInstance>()
const pwdRef = ref<FormInstance>()

const defaultForm = {
  siteName: import.meta.env.VITE_APP_TITLE || '管理后台',
  contactEmail: 'admin@example.com',
  icp: '',
  description: 'Vue3 + TypeScript 管理后台系统',
}

const form = reactive({ ...defaultForm })

const rules: FormRules = {
  siteName: [{ required: true, message: '请输入系统名称', trigger: 'blur' }],
  contactEmail: [
    { required: true, message: '请输入联系邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' },
  ],
}

const notify = reactive({
  newOrder: true,
  userRegister: true,
  systemAlert: true,
  email: false,
})

const security = reactive({
  twoFactor: false,
  sessionTimeout: 60,
  passwordPolicy: ['number', 'min8'] as string[],
})

const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const validateConfirmPwd = (_r: unknown, v: string, cb: (e?: Error) => void) => {
  v !== pwdForm.newPassword ? cb(new Error('两次密码不一致')) : cb()
}

const pwdRules: FormRules = {
  oldPassword: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPwd, trigger: 'blur' },
  ],
}

async function handleSave() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  ElMessage.success('设置已保存')
}

function handleReset() {
  Object.assign(form, defaultForm)
  ElMessage.info('已重置为默认值')
}

async function handleChangePassword() {
  const valid = await pwdRef.value?.validate().catch(() => false)
  if (!valid) return
  ElMessage.success('密码修改成功')
  Object.assign(pwdForm, { oldPassword: '', newPassword: '', confirmPassword: '' })
}
</script>

<style scoped>
.mt-20 {
  margin-top: 20px;
}
</style>
