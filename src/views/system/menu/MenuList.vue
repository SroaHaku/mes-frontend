<template>
  <div class="menu-list-container">
    <el-card>
      <div slot="header" class="clearfix">
        <span>菜单管理</span>
        <el-button type="primary" icon="el-icon-plus" size="mini" style="float: right" @click="handleAdd">
          新增
        </el-button>
      </div>

      <!-- 菜单树形表格 -->
      <el-table :data="menuList" border stripe size="mini" style="width: 100%; margin-top: 10px" row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" v-loading="loading">
        <el-table-column prop="menuName" label="菜单名称" width="180"></el-table-column>
        <el-table-column prop="menuType" label="菜单类型" width="100" align="center">
          <template slot-scope="scope">
            <el-tag size="mini">
              {{ scope.row.menuType === 0 ? '目录' : scope.row.menuType === 1 ? '菜单' : '按钮' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路由地址" width="200"></el-table-column>
        <el-table-column prop="component" label="组件路径" width="200"></el-table-column>
        <el-table-column prop="perms" label="权限标识" width="180"></el-table-column>
        <el-table-column prop="sort" label="排序" width="80" align="center"></el-table-column>
        <el-table-column label="操作" width="180" align="center">
          <template slot-scope="scope">
            <el-button type="text" icon="el-icon-edit" size="mini" @click="handleEdit(scope.row)">
              编辑
            </el-button>
            <el-button type="text" icon="el-icon-delete" size="mini" @click="handleDelete(scope.row)"
              style="color: #f56c6c" :disabled="scope.row.children && scope.row.children.length > 0">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="600px" :close-on-click-modal="false"
      :close-on-press-escape="false" @close="resetForm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px" size="mini" :disabled="submitLoading">
        <el-form-item label="上级菜单" prop="parentId">
          <!-- 移除导致上下文丢失的key，改用v-if控制渲染 -->
          <el-select v-model="form.parentId" placeholder="请选择上级菜单" clearable v-if="menuOptions.length >= 0">
            <el-option label="根菜单" :value="0"></el-option>
            <el-option v-for="menu in menuOptions" :key="`menu_option_${menu.id}`" :label="menu.menuName"
              :value="Number(menu.id)" :disabled="!!form.id && Number(menu.id) === Number(form.id)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="菜单名称" prop="menuName">
          <el-input v-model="form.menuName" placeholder="请输入菜单名称"></el-input>
        </el-form-item>
        <el-form-item label="菜单类型" prop="menuType">
          <el-radio-group v-model="form.menuType">
            <el-radio :label="0">目录</el-radio>
            <el-radio :label="1">菜单</el-radio>
            <el-radio :label="2">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="路由地址" prop="path">
          <el-input v-model="form.path" placeholder="请输入路由地址"></el-input>
        </el-form-item>
        <el-form-item label="组件路径" prop="component">
          <el-input v-model="form.component" placeholder="请输入组件路径"></el-input>
        </el-form-item>
        <el-form-item label="权限标识" prop="perms">
          <el-input v-model="form.perms" placeholder="请输入权限标识（如：sys:menu:add）"></el-input>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :step="1"></el-input-number>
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
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getMenuList, addMenu, updateMenu, deleteMenu } from '@/api/menu'

export default {
  name: 'MenuList',
  data() {
    return {
      menuList: [],
      menuOptions: [],
      flatMenuList: [],  // 完整扁平菜单列表，供重复校验使用
      loading: false,
      submitLoading: false,
      dialogVisible: false,
      dialogTitle: '',
      isAdd: true,
      form: {
        id: '',
        parentId: 0,
        menuName: '',
        menuType: 0,
        path: '',
        component: '',
        perms: '',
        sort: 0,
        status: 1
      }
    }
  },
  computed: {
    rules() {
      const vm = this
      return {
        menuName: [
          { required: true, message: '请输入菜单名称', trigger: 'blur' },
          { min: 1, max: 50, message: '菜单名称长度在1~50个字符之间', trigger: 'blur' },
          { validator: vm.validateMenuNameUnique, trigger: 'blur' }
        ],
        menuType: [
          { required: true, message: '请选择菜单类型', trigger: 'change' }
        ],
        path: [
          { required: true, message: '请输入路由地址', trigger: 'blur' },
          { max: 200, message: '路由地址长度不超过200个字符', trigger: 'blur' },
          { validator: vm.validatePathUnique, trigger: 'blur' }
        ],
        component: [
          { required: true, message: '请输入组件路径', trigger: 'blur' },
          { max: 200, message: '组件路径长度不超过200个字符', trigger: 'blur' }
        ],
        perms: [
          { max: 100, message: '权限标识长度不超过100个字符', trigger: 'blur' }
        ],
        sort: [
          { required: true, message: '请输入排序', trigger: 'blur' },
          { validator: vm.validateSortUnique, trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    this.loadMenuData() // 重命名方法，避免和之前的getMenuData混淆
  },
  methods: {
    // 核心修复：加载数据的逻辑拆分，确保数据完全加载后再渲染
    loadMenuData() {
      this.loading = true
      return getMenuList()
        .then(res => {
          const menuData = res.data || []

          // 1. 保存完整扁平列表，供重复校验使用
          this.flatMenuList = menuData

          // 2. 先构建树形结构
          this.menuList = this.buildMenuTree(menuData)

          // 3. 构建下拉选项（仅显示目录类型，因为只有目录能有下级菜单）
          const options = menuData.filter(menu => {
            return Number(menu.menuType) === 0
          })

          // 4. 直接赋值，不使用$nextTick，避免渲染时机问题
          this.menuOptions = options
        })
        .catch(() => {
          this.$message.error('获取菜单列表失败！')
        })
        .finally(() => {
          this.loading = false
        })
    },

    buildMenuTree(menuList) {
      if (!menuList || menuList.length === 0) return []

      const menuMap = {}
      const tree = []

      // 初始化map，给每个菜单添加children属性
      menuList.forEach(menu => {
        menuMap[menu.id] = { ...menu, children: [] }
      })

      // 构建树形结构
      menuList.forEach(menu => {
        const parentId = Number(menu.parentId)
        if (parentId === 0) {
          tree.push(menuMap[menu.id])
        } else if (menuMap[parentId]) {
          menuMap[parentId].children.push(menuMap[menu.id])
        }
      })

      // 递归对每个节点的子节点按sort升序排列
      const sortChildren = (nodes) => {
        nodes.sort((a, b) => (a.sort || 0) - (b.sort || 0))
        nodes.forEach(node => {
          if (node.children && node.children.length > 0) {
            sortChildren(node.children)
          }
        })
      }
      sortChildren(tree)

      return tree
    },

    async handleAdd() {
      this.isAdd = true
      this.dialogTitle = '新增菜单'
      this.resetForm()
      // 等待数据加载完成，确保 flatMenuList 已填充，校验器可用
      await this.loadMenuData()
      this.dialogVisible = true
    },

    handleEdit(row) {
      this.isAdd = false
      this.dialogTitle = '编辑菜单'
      this.resetForm()
      // 回显数据，统一转数字
      this.form = {
        id: row.id,
        parentId: Number(row.parentId),
        menuName: row.menuName,
        menuType: Number(row.menuType),
        path: row.path || '',
        component: row.component || '',
        perms: row.perms || '',
        sort: Number(row.sort) || 0,
        status: Number(row.status)
      }
      this.dialogVisible = true
    },

    handleDelete(row) {
      this.$confirm('确定要删除该菜单吗？删除后无法恢复！', '警告', {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          deleteMenu(row.id)
            .then(() => {
              this.$message.success('菜单删除成功！')
              this.loadMenuData()
            })
            .catch(error => {
              console.error('删除菜单失败:', error)
              this.$message.error('删除菜单失败！' + (error.message || ''))
            })
        })
        .catch(() => {
          this.$message.info('已取消删除')
        })
    },

    handleSubmit() {
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          this.submitLoading = true
          const submitForm = { ...this.form }

          const requestPromise = this.isAdd
            ? addMenu(submitForm)
            : updateMenu(submitForm)

          requestPromise
            .then(() => {
              this.$message.success(this.isAdd ? '菜单新增成功！' : '菜单编辑成功！')
              this.dialogVisible = false
              this.loadMenuData()
              // 重新生成路由，实现动态加载
              this.$store.dispatch('GenerateRoutes').catch(() => {
              })
            })
            .catch(error => {
              this.$message.error((this.isAdd ? '新增' : '编辑') + '菜单失败！' + (error.message || ''))
            })
            .finally(() => {
              this.submitLoading = false
            })
        }
      })
    },

    resetForm() {
      this.form = {
        id: '',
        parentId: 0,
        menuName: '',
        menuType: 0,
        path: '',
        component: '',
        perms: '',
        sort: 0,
        status: 1
      }
      if (this.$refs.formRef) {
        this.$refs.formRef.resetFields()
      }
    },

    // ==================== 校验辅助方法 ====================

    /**
     * 获取指定 parentId 下的所有兄弟菜单（不含自身）
     */
    getSiblings(parentId) {
      const pid = Number(parentId)
      return this.flatMenuList.filter(m => {
        const mParentId = Number(m.parentId)
        const mId = Number(m.id)
        const formId = this.form.id ? Number(this.form.id) : null
        return mParentId === pid && mId !== formId
      })
    },

    /**
     * 校验菜单名称唯一性：同一上级菜单下，菜单名称不能重复
     */
    validateMenuNameUnique(rule, value, callback) {
      if (!value) return callback()
      const siblings = this.getSiblings(this.form.parentId)
      const duplicate = siblings.find(m => m.menuName === value.trim())
      if (duplicate) {
        callback(new Error(`菜单名称"${value}"已在同级菜单中存在`))
      } else {
        callback()
      }
    },

    /**
     * 校验路由地址唯一性：同一上级菜单下，路由地址不能重复
     */
    validatePathUnique(rule, value, callback) {
      if (!value) return callback()
      const siblings = this.getSiblings(this.form.parentId)
      const duplicate = siblings.find(m => m.path === value.trim())
      if (duplicate) {
        callback(new Error(`路由地址"${value}"已在同级菜单中存在`))
      } else {
        callback()
      }
    },

    /**
     * 校验排序唯一性：同一上级菜单下，排序不能相同
     */
    validateSortUnique(rule, value, callback) {
      if (value === null || value === undefined || value === '') return callback()
      const siblings = this.getSiblings(this.form.parentId)
      const duplicate = siblings.find(m => Number(m.sort) === Number(value))
      if (duplicate) {
        callback(new Error(`排序号"${value}"已在同级菜单中存在（${duplicate.menuName}）`))
      } else {
        callback()
      }
    }
  }
}
</script>

<style scoped>
.menu-list-container {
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

/* 确保下拉选项样式正常 */
::v-deep .el-select-dropdown__item {
  color: #333 !important;
}

::v-deep .el-select-dropdown__item.is-disabled {
  color: #ccc !important;
}
</style>