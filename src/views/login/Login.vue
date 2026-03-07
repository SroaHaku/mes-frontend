<template>
  <div class="login-container">
    <el-form ref="loginForm" :model="loginForm" :rules="loginRules" label-width="80px" class="login-form">
      <h3 class="title">MES 系统登录</h3>
      <el-form-item label="用户名" prop="username">
        <el-input v-model="loginForm.username" placeholder="请输入用户名" autofocus></el-input>
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input type="password" v-model="loginForm.password" placeholder="请输入密码" @keyup.enter.native="handleLogin"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleLogin" class="login-btn" :loading="loading">
          登录
        </el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { login } from '@/api/system/user'

export default {
  name: 'Login',
  data() {
    return {
      loading: false,
      loginForm: {
        username: 'admin',
        password: '123456'
      },
      loginRules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      }
    }
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate((valid) => {
        if (valid) {
          this.loading = true
          login(this.loginForm)
            .then((res) => {
              if (!res || res.code !== 200) {
                throw new Error(res?.msg || res?.message || '登录失败')
              }
              
              const token = res.token
              localStorage.setItem('token', token)
              localStorage.setItem('userInfo', JSON.stringify(res.user || {}))
              
              this.$message.success(res.msg || res.message || '登录成功！')
              
              // 跳转到 dashboard，触发 permission 守卫
              this.$router.replace({ path: '/dashboard' })
            })
            .catch((err) => {
              console.error('登录错误:', err)
              this.$message.error(err.message || err.msg || '登录失败')
            })
            .finally(() => {
              this.loading = false
            })
        }
      })
    }
  }
}
</script>

<style scoped>
.login-container {
  width: 100%; height: 100vh;
  display: flex; justify-content: center; align-items: center;
  background-color: #f5f5f5;
}
.login-form {
  width: 400px; padding: 30px; background: #fff;
  border-radius: 8px; box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
}
.title { text-align: center; margin-bottom: 20px; color: #1989fa; font-size: 20px; font-weight: bold; }
.login-btn { width: 100%; }
</style>
