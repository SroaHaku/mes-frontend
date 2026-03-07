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
      :close-on-press-escape="false">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px" size="mini" :disabled="submitLoading">
        <el-form-item label="上级菜单" prop="parentId">
          <el-select v-model="form.parentId" placeholder="请选择上级菜单">
            <el-option label="根菜单" value="0"></el-option>
            <el-option v-for="menu in menuOptions" :key="menu.id" :label="menu.menuName" :value="menu.id.toString()"
              :disabled="form.id && menu.id === form.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="菜单名称" prop="menuName">
          <el-input v-model="form.menuName" placeholder="请输入菜单名称"></el-input>
        </el-form-item>
        <el-form-item label="菜单类型" prop="menuType">
          <el-radio-group v-model="form.menuType">
            <el-radio label="0">目录</el-radio>
            <el-radio label="1">菜单</el-radio>
            <el-radio label="2">按钮</el-radio>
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
          <el-input-number v-model="form.sort" min="0" step="1"></el-input-number>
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
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
// 引入所有菜单接口
import { getMenuList, addMenu, updateMenu, deleteMenu } from '@/api/system/menu'

export default {
  name: 'MenuList',
  data() {
    return {
      // 菜单列表
      menuList: [],
      // 菜单下拉选项（上级菜单选择）
      menuOptions: [],
      // 加载状态
      loading: false,
      // 提交按钮加载状态
      submitLoading: false,
      // 弹窗相关
      dialogVisible: false,
      dialogTitle: '',
      isAdd: true,
      // 表单数据
      form: {
        id: '',
        parentId: '0',
        menuName: '',
        menuType: '0',
        path: '',
        component: '',
        perms: '',
        sort: 0,
        status: '1'
      },
      // 表单校验规则（增强版）
      rules: {
        menuName: [
          { required: true, message: '请输入菜单名称', trigger: 'blur' },
          { min: 1, max: 50, message: '菜单名称长度在1~50个字符之间', trigger: 'blur' }
        ],
        menuType: [
          { required: true, message: '请选择菜单类型', trigger: 'change' }
        ],
        path: [
          { max: 200, message: '路由地址长度不超过200个字符', trigger: 'blur' }
        ],
        component: [
          { max: 200, message: '组件路径长度不超过200个字符', trigger: 'blur' }
        ],
        perms: [
          { max: 100, message: '权限标识长度不超过100个字符', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    // 页面加载时查询菜单列表
    this.getMenuData()
  },
  methods: {
    /**
     * 1. 查询菜单列表（核心查询逻辑）
     */
    getMenuData() {
      this.loading = true
      getMenuList()
        .then(res => {
          console.log('获取菜单列表成功:', res)
          // 解构后端返回的标准格式数据（{code:200, data:[]}）
          const menuData = res.data || []

          // 构建树形结构（表格展示）
          this.menuList = this.buildMenuTree(menuData)
          // 构建下拉选项（上级菜单选择）
          this.menuOptions = this.buildMenuOptions(menuData)
        })
        .catch(error => {
          console.error('获取菜单列表失败:', error)
          this.$message.error('获取菜单列表失败！')
        })
        .finally(() => {
          // 无论成功失败，关闭加载状态
          this.loading = false
        })
    },

    /**
     * 构建菜单树形结构（用于表格展示）
     */
    buildMenuTree(menuList) {
      if (!menuList || menuList.length === 0) return []

      const menuMap = {}
      const tree = []

      // 1. 所有菜单存入Map，初始化children
      menuList.forEach(menu => {
        menuMap[menu.id] = {
          ...menu,
          children: []
        }
      })

      // 2. 构建父子关系
      menuList.forEach(menu => {
        if (menu.parentId === 0 || menu.parentId === '0') {
          // 顶级菜单
          tree.push(menuMap[menu.id])
        } else {
          // 子菜单：如果父菜单存在则添加，否则作为顶级菜单
          if (menuMap[menu.parentId]) {
            menuMap[menu.parentId].children.push(menuMap[menu.id])
          } else {
            tree.push(menuMap[menu.id])
          }
        }
      })

      return tree
    },

    /**
     * 构建菜单下拉选项（用于上级菜单选择）
     */
    buildMenuOptions(menuList) {
      if (!menuList || menuList.length === 0) return []
      // 过滤掉按钮类型（按钮不能作为上级菜单）
      return menuList.filter(menu => menu.menuType !== 2)
    },

    /**
     * 2. 新增菜单（打开弹窗）
     */
    handleAdd() {
      this.isAdd = true
      this.dialogTitle = '新增菜单'
      // 重置表单
      this.resetForm()
      // 打开弹窗
      this.dialogVisible = true
    },

    /**
     * 3. 编辑菜单（打开弹窗并回显数据）
     */
    handleEdit(row) {
      this.isAdd = false
      this.dialogTitle = '编辑菜单'
      // 重置表单
      this.resetForm()
      // 回显数据（注意类型转换：后端是数字，前端表单是字符串）
      this.form = {
        id: row.id,
        parentId: row.parentId.toString(),
        menuName: row.menuName,
        menuType: row.menuType.toString(),
        path: row.path || '',
        component: row.component || '',
        perms: row.perms || '',
        sort: row.sort || 0,
        status: row.status.toString()
      }
      // 打开弹窗
      this.dialogVisible = true
    },

    /**
     * 4. 删除菜单（带确认提示）
     */
    handleDelete(row) {
      // 二次确认
      this.$confirm('确定要删除该菜单吗？删除后无法恢复！', '警告', {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          // 调用删除接口
          deleteMenu(row.id)
            .then(() => {
              this.$message.success('菜单删除成功！')
              // 重新查询列表
              this.getMenuData()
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

    /**
     * 5. 提交表单（新增/编辑统一处理）
     */
    handleSubmit() {
      // 表单校验
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          this.submitLoading = true
          // 构造提交数据（类型转换：前端字符串转后端数字）
          const submitForm = {
            ...this.form,
            parentId: Number(this.form.parentId),
            menuType: Number(this.form.menuType),
            sort: Number(this.form.sort),
            status: Number(this.form.status)
          }

          // 区分新增/编辑
          const requestPromise = this.isAdd
            ? addMenu(submitForm)  // 新增
            : updateMenu(submitForm) // 编辑

          requestPromise
            .then(() => {
              this.$message.success(this.isAdd ? '菜单新增成功！' : '菜单编辑成功！')
              // 关闭弹窗
              this.dialogVisible = false
              // 重新查询列表
              this.getMenuData()
            })
            .catch(error => {
              console.error(this.isAdd ? '新增菜单失败:' : '编辑菜单失败:', error)
              this.$message.error((this.isAdd ? '新增' : '编辑') + '菜单失败！' + (error.message || ''))
            })
            .finally(() => {
              // 关闭提交加载状态
              this.submitLoading = false
            })
        }
      })
    },

    /**
     * 重置表单（复用逻辑）
     */
    resetForm() {
      // 重置表单数据
      this.form = {
        id: '',
        parentId: '0',
        menuName: '',
        menuType: '0',
        path: '',
        component: '',
        perms: '',
        sort: 0,
        status: '1'
      }
      // 重置表单校验状态
      if (this.$refs.formRef) {
        this.$refs.formRef.resetFields()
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
</style>