<template>
  <div class="user-list-container">
    <el-card>
      <div slot="header" class="clearfix">
        <span>用户管理</span>
        <div style="float: right">
          <el-button type="success" icon="el-icon-refresh" size="mini" @click="handleRefresh">刷新</el-button>
          <el-button type="primary" icon="el-icon-plus" size="mini" @click="handleAdd">新增用户</el-button>
        </div>
      </div>

      <el-table :data="userList" border stripe size="mini" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" align="center"></el-table-column>
        <el-table-column prop="username" label="用户名" min-width="120"></el-table-column>
        <el-table-column prop="realName" label="姓名" min-width="100"></el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180"></el-table-column>
        <el-table-column prop="phone" label="手机号" min-width="130"></el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'" size="mini">
              {{ scope.row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" align="center">
          <template slot-scope="scope">
            <el-button type="text" icon="el-icon-edit" size="mini" @click="handleEdit(scope.row)">
              编辑
            </el-button>
            <el-button type="text" icon="el-icon-user" size="mini" @click="handleAssignRole(scope.row)" style="color: #409EFF">
              分配角色
            </el-button>
            <el-button type="text" icon="el-icon-delete" size="mini"
              style="color: #f56c6c" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="queryParams.currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="queryParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        style="margin-top: 20px; text-align: right;"
      />
    </el-card>

    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="520px"
      :close-on-click-modal="false" :close-on-press-escape="false" @close="resetForm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px" size="mini"
        :disabled="submitLoading">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" :disabled="!isAdd"></el-input>
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入姓名"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="isAdd">
          <el-input v-model="form.password" type="password" placeholder="请输入密码"
            show-password></el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号"></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">正常</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </div>
    </el-dialog>

    <el-dialog title="分配角色" :visible.sync="roleDialogVisible" width="450px" :close-on-click-modal="false">
      <el-form :model="roleForm" label-width="80px" size="mini">
        <el-form-item label="用户">
          <el-tag type="info">{{ currentUserInfo }}</el-tag>
        </el-form-item>
        <el-form-item label="角色">
          <el-checkbox-group v-model="selectedRoleIds">
            <el-checkbox v-for="role in roleList" :key="role.id" :label="role.id">
              {{ role.roleName }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRoleAssign" :loading="submitLoading">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getUserList, addUser, updateUser, deleteUser, assignUserRole, getUserRoleIds } from '@/api/user'
import { getAllRoles } from '@/api/role'

export default {
  name: 'UserList',
  data() {
    return {
      userList: [],
      roleList: [],
      loading: false,
      submitLoading: false,
      total: 0,
      queryParams: {
        currentPage: 1,
        pageSize: 10
      },
      dialogVisible: false,
      roleDialogVisible: false,
      dialogTitle: '',
      isAdd: true,
      currentUserId: null,
      currentUserInfo: '',
      selectedRoleIds: [],
      form: {
        id: '',
        username: '',
        realName: '',
        password: '',
        email: '',
        phone: '',
        status: 1
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 2, max: 50, message: '用户名长度在2~50个字符之间', trigger: 'blur' }
        ],
        realName: [
          { required: true, message: '请输入姓名', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, max: 50, message: '密码长度在6~50个字符之间', trigger: 'blur' }
        ],
        email: [
          { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
        ],
        phone: [
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    this.loadUserList()
  },
  methods: {
    loadUserList() {
      this.loading = true
      getUserList(this.queryParams)
        .then(res => {
          if (res.code === 200) {
            this.userList = res.data.records || res.data || []
            this.total = res.data.total || this.userList.length
          } else {
            this.$message.error(res.message || '获取用户列表失败')
          }
        })
        .catch(() => {
          this.$message.error('获取用户列表失败！')
        })
        .finally(() => {
          this.loading = false
        })
    },

    handleRefresh() {
      this.loadUserList()
    },

    handleSizeChange(val) {
      this.queryParams.pageSize = val
      this.queryParams.currentPage = 1
      this.loadUserList()
    },

    handleCurrentChange(val) {
      this.queryParams.currentPage = val
      this.loadUserList()
    },

    handleAdd() {
      this.isAdd = true
      this.dialogTitle = '新增用户'
      this.resetForm()
      this.dialogVisible = true
    },

    handleEdit(row) {
      this.isAdd = false
      this.dialogTitle = '编辑用户'
      this.resetForm()
      this.form = {
        id: row.id,
        username: row.username || '',
        realName: row.realName || '',
        password: '',
        email: row.email || '',
        phone: row.phone || '',
        status: row.status != null ? row.status : 1
      }
      this.dialogVisible = true
    },

    handleDelete(row) {
      this.$confirm(`确定要删除用户"${row.username}"吗？删除后无法恢复！`, '警告', {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          deleteUser(row.id)
            .then(() => {
              this.$message.success('用户删除成功！')
              this.loadUserList()
            })
            .catch(error => {
              this.$message.error('删除失败！' + (error.message || ''))
            })
        })
        .catch(() => {
          this.$message.info('已取消删除')
        })
    },

    handleAssignRole(row) {
      this.currentUserId = row.id
      this.currentUserInfo = `${row.realName || row.username}`
      this.roleDialogVisible = true
      this.loadRoleList()
      this.loadUserRoles()
    },

    loadRoleList() {
      getAllRoles()
        .then(res => {
          if (res.code === 200) {
            this.roleList = res.data || []
          }
        })
        .catch(() => {
          this.$message.error('获取角色列表失败！')
        })
    },

    loadUserRoles() {
      getUserRoleIds(this.currentUserId)
        .then(res => {
          this.selectedRoleIds = res.data || []
        })
        .catch(() => {
          this.$message.error('获取用户角色失败！')
        })
    },

    handleSaveRoleAssign() {
      this.submitLoading = true
      assignUserRole(this.currentUserId, this.selectedRoleIds)
        .then(() => {
          this.$message.success('角色分配成功！')
          this.roleDialogVisible = false
        })
        .catch(error => {
          this.$message.error('角色分配失败！' + (error.message || ''))
        })
        .finally(() => {
          this.submitLoading = false
        })
    },

    handleSubmit() {
      this.$refs.formRef.validate((valid) => {
        if (!valid) return

        this.submitLoading = true
        const submitData = { ...this.form }
        if (!this.isAdd && !submitData.password) {
          delete submitData.password
        }

        const request = this.isAdd ? addUser(submitData) : updateUser(submitData)

        request
          .then(() => {
            this.$message.success(this.isAdd ? '用户新增成功！' : '用户编辑成功！')
            this.dialogVisible = false
            this.loadUserList()
          })
          .catch(error => {
            console.log(error)
          })
          .finally(() => {
            this.submitLoading = false
          })
      })
    },

    resetForm() {
      this.form = {
        id: '',
        username: '',
        realName: '',
        password: '',
        email: '',
        phone: '',
        status: 1
      }
      if (this.$refs.formRef) {
        this.$refs.formRef.resetFields()
      }
    }
  }
}
</script>

<style scoped>
.user-list-container {
  padding: 20px;
}
.clearfix::after {
  content: '';
  display: block;
  clear: both;
}
.dialog-footer {
  text-align: right;
}
</style>