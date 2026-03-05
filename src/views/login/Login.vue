<template>
  <div class="login-container">
    <el-card class="login-card">
      <div slot="header" class="login-title">
        <h2>MES 系统登录</h2>
      </div>
      <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form">
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" prefix-icon="el-icon-user" clearable></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" prefix-icon="el-icon-lock"
            clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="login-button" @click="handleLogin" :loading="loading">
            登录
          </el-button>
        </el-form-item>
        <div class="register-link">
          还没有账号？<a href="/register">立即注册</a>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { login } from '@/api/user'
import { setToken } from '@/utils/auth' // 导入设置token的方法

export default {
  name: 'Login',
  data() {
    return {
      loginForm: {
        username: '',
        password: ''
      },
      loginRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' }
        ]
      },
      loading: false
    }
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          login(this.loginForm)
            .then(response => {
              // 检查响应中是否有token
              if (response.data && response.data.token) {
                // 存储token
                setToken(response.data.token)             
                // 显示登录成功消息
                this.$message.success('登录成功')
                // 检查当前URL中的redirect参数
                const redirectPath = this.$route.query.redirect || '/dashboard'
                // 重新加载页面，让路由守卫处理跳转
                window.location.reload()
              } else {
                this.$message.error('登录失败：未获取到认证信息')
              }
            })
            .catch(error => {
              this.$message.error(error || '登录失败')
            })
            .finally(() => {
              this.loading = false
            })
        }
      })
    }
  },
  created() {
    // 如果已经登录，跳转到首页
    if (this.$store.getters.token) {
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
/* 样式保持不变 */
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f7fa;
}

.login-card {
  width: 400px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.login-title {
  text-align: center;
}

.login-form {
  padding: 20px 40px;
}

.login-button {
  width: 100%;
}

.register-link {
  text-align: center;
  margin-top: 15px;
}

.register-link a {
  color: #1890ff;
  text-decoration: none;
}
</style>
