<template>
  <PageContainer title="用户列表">
    <template #actions>
      <el-button type="primary" @click="handleAdd">
        <i class="el-icon-plus"></i> 新增用户
      </el-button>
    </template>

    <!-- 搜索区域 -->
    <el-form :inline="true" :model="searchForm" class="search-form">
      <el-form-item label="用户名">
        <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable style="width: 200px"></el-input>
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
          <el-option label="正常" value="1"></el-option>
          <el-option label="禁用" value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="getUserList">搜索</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 用户表格 -->
    <el-table :data="userList" border v-loading="loading" element-loading-text="加载中...">
      <el-table-column type="index" label="序号" width="60"></el-table-column>
      <el-table-column prop="username" label="用户名" width="120"></el-table-column>
      <el-table-column prop="realName" label="真实姓名" width="120"></el-table-column>
      <el-table-column label="用户权限" width="180">
        <template slot-scope="scope">
          <span v-if="scope.row.roles && scope.row.roles.length > 0">
            {{ scope.row.roles.join('，') }} 
          </span>
          <span v-else class="text-gray">未分配</span>
        </template>
      </el-table-column>
      <el-table-column prop="email" label="邮箱"></el-table-column>
      <el-table-column prop="phone" label="手机号" width="130"></el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0"
            @change="handleStatusChange(scope.row)"></el-switch>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180"></el-table-column>
      <el-table-column prop="lastLoginTime" label="最后登录时间" width="180"></el-table-column>
      <el-table-column label="操作" width="180">
        <template slot-scope="scope">
          <el-button type="text" size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button type="text" size="small" text-color="#f56c6c" @click="handleDelete(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination :current-page="pageNum" :page-size="pageSize" :total="total" :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next, jumper" @size-change="handleSizeChange"
      @current-change="handleCurrentChange" style="margin-top: 15px; text-align: right"></el-pagination>
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import { getUserList, updateUserStatus, deleteUser } from '@/api/user'
import { Message, MessageBox } from 'element-ui'
import { formatDateTime } from '@/utils/format'

export default {
  components: { PageContainer },
  data() {
    return {
      searchForm: {
        username: '',
        status: ''
      },
      userList: [],
      loading: false,
      pageNum: 1,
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
      this.loading = true
      const params = {
        username: this.searchForm.username,
        status: this.searchForm.status !== '' ? Number(this.searchForm.status) : null,
        pageNum: this.pageNum,
        pageSize: this.pageSize
      }
      getUserList(params).then(res => {
        const pageData = res.data;
        // 格式化时间并处理用户列表
        const formattedList = pageData.records.map(user => ({
          ...user,
          createTime: formatDateTime(user.createTime),
          lastLoginTime: formatDateTime(user.lastLoginTime)
        }));
        this.userList = formattedList;       // 表格数据
        this.total = pageData.total;         // 总记录数
        this.pageNum = pageData.current;     // 当前页码
        this.pageSize = pageData.size;       // 每页条数
        this.loading = false;
      }).catch(err => {
        this.$message.error('获取用户列表失败：' + err.message);
        this.loading = false;
        console.error('获取用户列表出错：', err);
      });
    },

    // 重置搜索条件
    resetSearch() {
      this.searchForm = {
        username: '',
        status: ''
      }
      this.pageNum = 1
      this.getUserList()
    },

    // 切换页码
    handleCurrentChange(val) {
      this.pageNum = val
      this.getUserList()
    },

    // 切换每页条数
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.getUserList()
    },

    // 状态切换
    handleStatusChange(row) {
      const status = Number(row.status)
      updateUserStatus(row.id, status).then(() => {
        Message.success('状态更新成功')
      }).catch(err => {
        // 失败时回滚状态
        row.status = status === '1' ? '0' : '1'
        Message.error('状态更新失败：' + err.message)
        console.error('状态更新出错：', err);
      })
    },

    // 新增用户
    handleAdd() {
      this.$router.push('/user/addUser')
    },

    // 编辑用户
    handleEdit(row) {
      this.$router.push(`/user/edit/${row.id}`)
    },

    // 删除用户
    handleDelete(row) {
      MessageBox.confirm(`确定要删除用户【${row.username}】吗？`, '删除确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteUser(row.id);
          Message.success('删除成功');
          this.getUserList(); // 刷新用户列表
        } catch (error) {
          Message.error(error.message || '删除失败');
        }
      }).catch(() => {
        Message.info('已取消删除');
      });
    }
  }
}
</script>

<style scoped>
.search-form {
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.text-gray {
  color: #999;
  font-style: italic;
}
</style>