<template>
  <div class="role-list-container">
    <el-card>
      <div slot="header" class="clearfix">
        <span>角色管理</span>
        <div style="float: right">
          <el-button type="success" icon="el-icon-refresh" size="mini" @click="handleRefresh">刷新</el-button>
          <el-button type="primary" icon="el-icon-plus" size="mini" @click="handleAdd">新增角色</el-button>
        </div>
      </div>

      <el-table :data="roleList" border stripe size="mini" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" align="center"></el-table-column>
        <el-table-column prop="roleName" label="角色名称" min-width="120"></el-table-column>
        <el-table-column prop="roleCode" label="角色编码" min-width="120"></el-table-column>
        <el-table-column prop="roleDesc" label="角色描述" min-width="200"></el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'" size="mini">
              {{ scope.row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170"></el-table-column>
        <el-table-column label="操作" width="200" align="center">
          <template slot-scope="scope">
            <el-button type="text" icon="el-icon-edit" size="mini" @click="handleEdit(scope.row)">
              编辑
            </el-button>
            <el-button type="text" icon="el-icon-setting" size="mini" @click="handleAssignMenu(scope.row)" style="color: #409EFF">
              分配菜单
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
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="请输入角色名称"></el-input>
        </el-form-item>
        <el-form-item label="角色编码" prop="roleCode">
          <el-input v-model="form.roleCode" placeholder="请输入角色编码" :disabled="!isAdd"></el-input>
        </el-form-item>
        <el-form-item label="角色描述" prop="roleDesc">
          <el-input v-model="form.roleDesc" placeholder="请输入角色描述" type="textarea"></el-input>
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

    <el-dialog title="分配菜单" :visible.sync="menuDialogVisible" width="550px" :close-on-click-modal="false">
      <el-form :model="menuForm" label-width="80px" size="mini">
        <el-form-item label="角色">
          <el-tag type="info">{{ currentRoleInfo }}</el-tag>
        </el-form-item>
        <el-form-item label="菜单">
          <el-tree
            :data="menuTree"
            :props="{ label: 'menuName', children: 'children' }"
            show-checkbox
            :check-strictly="true"
            :default-checked-keys="checkedMenuIds"
            ref="menuTreeRef"
            @check="handleMenuCheck"
            default-expand-all
            style="max-height: 300px; overflow-y: auto;"
          ></el-tree>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="menuDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveMenuAssign" :loading="submitLoading">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getRoleList, addRole, updateRole, deleteRole, getAllRoles } from '@/api/role'
import { getMenuListIteration, assignRoleMenu, getRoleMenuIds } from '@/api/menu'

export default {
  name: 'RoleList',
  data() {
    return {
      roleList: [],
      menuTree: [],
      loading: false,
      submitLoading: false,
      total: 0,
      queryParams: {
        currentPage: 1,
        pageSize: 10
      },
      dialogVisible: false,
      menuDialogVisible: false,
      dialogTitle: '',
      isAdd: true,
      currentRoleId: null,
      currentRoleInfo: '',
      checkedMenuIds: [],
      form: {
        id: '',
        roleName: '',
        roleCode: '',
        roleDesc: '',
        status: 1
      },
      rules: {
        roleName: [
          { required: true, message: '请输入角色名称', trigger: 'blur' },
          { min: 2, max: 50, message: '角色名称长度在2~50个字符之间', trigger: 'blur' }
        ],
        roleCode: [
          { required: true, message: '请输入角色编码', trigger: 'blur' },
          { min: 2, max: 50, message: '角色编码长度在2~50个字符之间', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    this.loadRoleList()
  },
  methods: {
    loadRoleList() {
      this.loading = true
      getRoleList(this.queryParams)
        .then(res => {
          if (res.code === 200) {
            this.roleList = res.data.records || res.data || []
            this.total = res.data.total || this.roleList.length
          } else {
            this.$message.error(res.message || '获取角色列表失败')
          }
        })
        .catch(() => {
          this.$message.error('获取角色列表失败！')
        })
        .finally(() => {
          this.loading = false
        })
    },

    handleRefresh() {
      this.loadRoleList()
    },

    handleSizeChange(val) {
      this.queryParams.pageSize = val
      this.queryParams.currentPage = 1
      this.loadRoleList()
    },

    handleCurrentChange(val) {
      this.queryParams.currentPage = val
      this.loadRoleList()
    },

    handleAdd() {
      this.isAdd = true
      this.dialogTitle = '新增角色'
      this.resetForm()
      this.dialogVisible = true
    },

    handleEdit(row) {
      this.isAdd = false
      this.dialogTitle = '编辑角色'
      this.resetForm()
      this.form = {
        id: row.id,
        roleName: row.roleName || '',
        roleCode: row.roleCode || '',
        roleDesc: row.roleDesc || '',
        status: row.status != null ? row.status : 1
      }
      this.dialogVisible = true
    },

    handleDelete(row) {
      this.$confirm(`确定要删除角色"${row.roleName}"吗？删除后无法恢复！`, '警告', {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          deleteRole(row.id)
            .then(() => {
              this.$message.success('角色删除成功！')
              this.loadRoleList()
            })
            .catch(error => {
              this.$message.error('删除失败！' + (error.message || ''))
            })
        })
        .catch(() => {
          this.$message.info('已取消删除')
        })
    },

    handleAssignMenu(row) {
      this.currentRoleId = row.id
      this.currentRoleInfo = row.roleName
      this.menuDialogVisible = true
      this.loadMenuTree()
    },

    loadMenuTree() {
      getMenuListIteration()
        .then(res => {
          if (res.code === 200) {
            this.menuTree = res.data || []
            this.loadRoleMenuIds()
          }
        })
        .catch(() => {
          this.$message.error('获取菜单树失败！')
        })
    },

    loadRoleMenuIds() {
      getRoleMenuIds(this.currentRoleId)
        .then(res => {
          this.checkedMenuIds = res.data || []
          // 回显赋值给树形组件
          this.$nextTick(() => {
            if (this.$refs.menuTreeRef) {
              this.$refs.menuTreeRef.setCheckedKeys(this.checkedMenuIds)
            }
          })
        })
        .catch(() => {
          this.$message.error('获取角色菜单失败！')
        })
    },

    // 递归获取当前节点下所有子节点ID
    getAllChildIds(menu, ids) {
      if (!menu || !menu.children || menu.children.length === 0) return
      menu.children.forEach(child => {
        ids.push(child.id)
        this.getAllChildIds(child, ids)
      })
    },

    // 根据ID查找菜单对象
    findMenuById(menuList, id) {
      for (let item of menuList) {
        if (item.id === id) return item
        if (item.children && item.children.length) {
          const res = this.findMenuById(item.children, id)
          if (res) return res
        }
      }
      return null
    },

    // 树形勾选事件：勾选父级自动全选子级，取消父级自动取消子级
    handleMenuCheck(node, tree) {
      const treeRef = this.$refs.menuTreeRef
      let checkedKeys = [...tree.checkedKeys]
      const nodeId = node.id
      const menuItem = this.findMenuById(this.menuTree, nodeId)
      let childIds = []

      // 获取当前节点所有子节点ID
      this.getAllChildIds(menuItem, childIds)

      if (node.checked) {
        // 勾选：追加所有子节点
        childIds.forEach(id => {
          if (!checkedKeys.includes(id)) {
            checkedKeys.push(id)
          }
        })
      } else {
        // 取消勾选：移除所有子节点
        checkedKeys = checkedKeys.filter(id => !childIds.includes(id))
      }

      // 更新选中集合 & 同步树形状态
      this.checkedMenuIds = checkedKeys
      treeRef.setCheckedKeys(checkedKeys)
    },

    handleSaveMenuAssign() {
      this.submitLoading = true
      assignRoleMenu(this.currentRoleId, this.checkedMenuIds)
        .then(() => {
          this.$message.success('菜单分配成功！')
          this.menuDialogVisible = false
        })
        .catch(error => {
          this.$message.error('菜单分配失败！' + (error.message || ''))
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

        const request = this.isAdd ? addRole(submitData) : updateRole(submitData)

        request
          .then(() => {
            this.$message.success(this.isAdd ? '角色新增成功！' : '角色编辑成功！')
            this.dialogVisible = false
            this.loadRoleList()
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
        roleName: '',
        roleCode: '',
        roleDesc: '',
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
.role-list-container {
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