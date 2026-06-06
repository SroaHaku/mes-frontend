<template>
  <div class="user-list-container">
    <el-card>
      <div class="card-header">
        <el-button type="primary" icon="el-icon-plus">新增用户</el-button>
        <el-button type="success" icon="el-icon-refresh">刷新</el-button>
      </div>
      <el-table :data="userList" border style="width: 100%" stripe>
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="username" label="用户名"></el-table-column>
        <el-table-column prop="name" label="姓名"></el-table-column>
        <!-- 方案：用 Vue 模板语法渲染状态，避免 JSX -->
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="{$row}">
            <el-tag type="success" v-if="$row.status === 1">启用</el-tag>
            <el-tag type="danger" v-else>禁用</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <!-- 实际使用 $row，解决未使用变量报错 -->
          <template slot-scope="{$row}">
            <el-button 
              type="primary" 
              size="mini" 
              @click="handleEdit($row.id)"
            >编辑</el-button>
            <el-button 
              type="danger" 
              size="mini" 
              @click="handleDelete($row.id)"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        style="margin-top: 20px; text-align: right;"
      >
      </el-pagination>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'SysUserList', // 多单词组件名，符合规范
  data() {
    return {
      userList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0
    }
  },
  created() {
    this.getUserList()
  },
  methods: {
    // 获取用户列表
    getUserList() {
      this.userList = [
        { id: 1, username: 'admin', name: '系统管理员', status: 1 },
        { id: 2, username: 'test', name: '测试用户', status: 1 }
      ]
      this.total = this.userList.length
    },
    // 分页大小变更
    handleSizeChange(val) {
      this.pageSize = val
      this.getUserList()
    },
    // 页码变更
    handleCurrentChange(val) {
      this.currentPage = val
      this.getUserList()
    },
    // 编辑用户（实际使用 $row.id）
    handleEdit(userId) {
      console.log('准备编辑用户，ID：', userId)
      // 可后续添加编辑逻辑，如打开弹窗、请求接口等
    },
    // 删除用户（实际使用 $row.id）
    handleDelete(userId) {
      console.log('准备编辑用户，ID：', userId)
      // 可后续添加删除逻辑，如确认弹窗、请求接口等
    }
  }
}
</script>

<style scoped>
.user-list-container {
  padding: 20px;
}

.card-header {
  margin-bottom: 20px;
}
</style>