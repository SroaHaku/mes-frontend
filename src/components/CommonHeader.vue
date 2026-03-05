<template>
  <header class="header-container">
    <div class="left-container">
      <el-button
        icon="el-icon-menu"
        class="sidebar-button"
        @click="toggleSidebar"
      ></el-button>
    </div>
    <div class="right-container">
      <el-dropdown class="user-dropdown" @command="handleCommand">
        <div class="user-info">
          <span class="user-name" v-if="userInfo">{{ userInfo.realName || userInfo.username }}</span>
          <el-icon class="el-icon-caret-bottom" />
        </div>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="profile">个人资料</el-dropdown-item>
          <el-dropdown-item command="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
  </header>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'CommonHeader',
  computed: {
    ...mapGetters([
      'userInfo'
    ])
  },
  methods: {
    ...mapActions([
      'app/toggleSideBar',
      'user/logout'
    ]),
    toggleSidebar() {
      this['app/toggleSideBar']()
    },
    handleCommand(command) {
      if (command === 'logout') {
        this.handleLogout()
      } else if (command === 'profile') {
        this.handleProfile()
      }
    },
    handleLogout() {
      this['user/logout']().then(() => {
        this.$router.push('/login')
        this.$message.success('退出登录成功')
      })
    },
    handleProfile() {
      this.$router.push('/user/profile')
    }
  }
}
</script>

<style scoped>
.header-container {
  height: 50px;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}
.sidebar-button {
  font-size: 18px;
  padding: 0 10px;
  background: transparent;
  border: none;
  color: #333;
  cursor: pointer;
}
.right-container {
  display: flex;
  align-items: center;
}
.user-dropdown {
  cursor: pointer;
}
.user-info {
  display: flex;
  align-items: center;
  color: #333;
}
.user-name {
  margin-right: 5px;
}
</style>
