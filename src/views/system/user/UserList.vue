<template>
  <div class="user-list-container">
    <el-card>
      <div slot="header" class="clearfix">
        <span>用户管理</span>
        <el-button type="primary" icon="el-icon-plus" size="mini" style="float: right" @click="handleAdd">
          新增
        </el-button>
      </div>

      <!-- 搜索栏 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户名">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" size="mini"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleSearch">
            搜索
          </el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="handleReset">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 用户列表 -->
      <el-table :data="userList" border stripe size="mini" style="width: 100%; margin-top: 10px">
        <el-table-column prop="id" label="ID" width="80" align="center"></el-table-column>
        <el-table-column prop="username" label="用户名" width="120"></el-table-column>
        <el-table-column prop="realName" label="真实姓名" width="120"></el-table-column>
        <el-table-column prop="phone" label="手机号" width="150"></el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'" size="mini">
              {{ scope.row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="200"></el-table-column>
        <el-table-column label="操作" width="180" align="center">
          <template slot-scope="scope">
            <el-button type="text" icon="el-icon-edit" size="mini" @click="handleEdit(scope.row)">
              编辑
            </el-button>
            <el-button type="text" icon="el-icon-delete" size="mini" @click="handleDelete(scope.row)"
              style="color: #f56c6c">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="pageNum"
        :page-sizes="[10, 20, 50, 100]" :page-size="pageSize" layout="total, sizes, prev, pager, next, jumper"
        :total="total" style="margin-top: 20px; text-align: right" size="mini">
      </el-pagination>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="500px" :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px" size="mini">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="isAdd">
          <el-input type="password" v-model="form.password" placeholder="请输入密码"></el-input>
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入真实姓名"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号"></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="1">正常</el-radio>
            <el-radio label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getUserInfo, addUser, updateUser, deleteUser } from '@/api/system/user'

export default {
  name: 'UserList',
  data() {
    return {
      // 搜索条件
      searchForm: {
        username: ''
      },
      // 列表数据
      userList: [
        {
          id: 1,
          username: 'admin',
          realName: '系统管理员',
          phone: '13800138000',
          status: 1,
          createTime: '2026-03-07 10:00:00'
        }
      ],
      // 分页参数
      pageNum: 1,
      pageSize: 10,
      total: 1,
      // 弹窗相关
      dialogVisible: false,
      dialogTitle: '',
      isAdd: true,
      // 表单数据
      form: {
        id: '',
        username: '',
        password: '',
        realName: '',
        phone: '',
        status: 1
      },
      // 表单校验规则
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' }
        ],
        realName: [
          { required: true, message: '请输入真实姓名', trigger: 'blur' }
        ],
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          {
            pattern: /^1[3-9]\d{9}$/,
            message: '请输入正确的手机号',
            trigger: 'blur'
          }
        ]
      }
    }
  },
  methods: {
    // 搜索
    handleSearch() {
      // 此处仅演示，实际需调用接口查询
      this.$message.info('搜索功能待对接后端接口')
    },
    // 重置
    handleReset() {
      this.searchForm = {
        username: ''
      }
    },
    // 新增
    handleAdd() {
      this.isAdd = true
      this.dialogTitle = '新增用户'
      // 重置表单
      this.form = {
        id: '',
        username: '',
        password: '',
        realName: '',
        phone: '',
        status: 1
      }
      this.dialogVisible = true
    },
    // 编辑
    handleEdit(row) {
      this.isAdd = false
      this.dialogTitle = '编辑用户'
      // 回显数据
      this.form = {
        id: row.id,
        username: row.username,
        password: '', // 编辑时不回显密码
        realName: row.realName,
        phone: row.phone,
        status: row.status
      }
      this.dialogVisible = true
    },
    // 删除
    handleDelete(row) {
      this.$confirm('确定要删除该用户吗？', '提示', {
        type: 'warning'
      }).then(() => {
        deleteUser(row.id).then(() => {
          this.$message.success('删除成功！')
          // 刷新列表
          this.handleSearch()
        }).catch(() => {
          this.$message.error('删除失败！')
        })
      })
    },
    // 提交表单
    handleSubmit() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (this.isAdd) {
            // 新增
            addUser(this.form).then(() => {
              this.$message.success('新增成功！')
              this.dialogVisible = false
              this.handleSearch()
            }).catch(() => {
              this.$message.error('新增失败！')
            })
          } else {
            // 编辑
            updateUser(this.form).then(() => {
              this.$message.success('编辑成功！')
              this.dialogVisible = false
              this.handleSearch()
            }).catch(() => {
              this.$message.error('编辑失败！')
            })
          }
        }
      })
    },
    // 分页大小改变
    handleSizeChange(val) {
      this.pageSize = val
      this.handleSearch()
    },
    // 当前页改变
    handleCurrentChange(val) {
      this.pageNum = val
      this.handleSearch()
    }
  }
}
</script>

<style scoped>
.user-list-container {
  padding: 20px;
}

.search-form {
  margin-bottom: 10px;
}
</style>