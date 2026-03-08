<template>
  <div class="login-container">
    <el-card class="login-card">
      <div class="login-title">MES 系统登录</div>
      <el-form
        ref="loginForm"
        :model="loginForm"
        :rules="loginRules"
        label-width="80px"
        class="login-form"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            @keyup.enter.native="handleLogin"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'AppLogin',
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
          console.log('[Login] 开始登录...')
          
          this.$store.dispatch('Login', this.loginForm).then(() => {
            console.log('[Login] 登录成功')
            this.$message.success('登录成功！')
            
            const redirect = this.$route.query.redirect || '/dashboard'
            
            setTimeout(() => {
              this.$router.replace({ path: redirect }).catch(err => {
                if (!err.message.includes('Navigation cancelled')) {
                  console.error('[Login] 跳转失败:', err)
                }
              })
            }, 200)
            
            this.loading = false
          }).catch(error => {
            console.error('[Login] 登录失败:', error)
            this.$message.error(error.message || '登录失败')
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
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f5f5;
}

.login-card {
  width: 400px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.login-title {
  text-align: center;
  font-size: 20px;
  margin-bottom: 20px;
  color: #1989fa;
}

.login-form {
  padding: 0 20px 20px;
}

.login-btn {
  width: 100%;
}
</style>
