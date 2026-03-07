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
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
        <el-table-column prop="menuName" label="菜单名称" width="180"></el-table-column>
        <el-table-column prop="menuType" label="菜单类型" width="100" align="center">
          <template slot-scope="scope">
            <el-tag size="mini">
              {{
                scope.row.menuType === 0 ? '目录' :
                  scope.row.menuType === 1 ? '菜单' : '按钮'
              }}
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
              style="color: #f56c6c">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="600px" :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px" size="mini">
        <el-form-item label="上级菜单" prop="parentId">
          <el-select v-model="form.parentId" placeholder="请选择上级菜单">
            <el-option label="根菜单" value="0"></el-option>
            <el-option v-for="menu in menuOptions" :key="menu.id" :label="menu.menuName" :value="menu.id"></el-option>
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
          <el-input v-model="form.perms" placeholder="请输入权限标识"></el-input>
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
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getMenuList } from '@/api/system/menu'

export default {
  name: 'MenuList',
  data() {
    return {
      // 菜单列表
      menuList: [],
      // 菜单下拉选项
      menuOptions: [],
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
      // 表单校验规则
      rules: {
        menuName: [
          { required: true, message: '请输入菜单名称', trigger: 'blur' }
        ],
        menuType: [
          { required: true, message: '请选择菜单类型', trigger: 'change' }
        ]
      }
    }
  },
  created() {
    this.getMenuData()
  },
  methods: {
    // 获取菜单数据
    getMenuData() {
      getMenuList().then(res => {
        this.menuList = res
        this.menuOptions = res
      }).catch(() => {
        this.$message.error('获取菜单列表失败！')
      })
    },
    // 新增
    handleAdd() {
      this.isAdd = true
      this.dialogTitle = '新增菜单'
      // 重置表单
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
      this.dialogVisible = true
    },
    // 编辑
    handleEdit(row) {
      this.isAdd = false
      this.dialogTitle = '编辑菜单'
      // 回显数据
      this.form = {
        id: row.id,
        parentId: row.parentId.toString(),
        menuName: row.menuName,
        menuType: row.menuType.toString(),
        path: row.path,
        component: row.component,
        perms: row.perms,
        sort: row.sort,
        status: row.status.toString()
      }
      this.dialogVisible = true
    },
    // 删除
    handleDelete(row) {
      this.$confirm('确定要删除该菜单吗？', '提示', {
        type: 'warning'
      }).then(() => {
        // 此处仅演示，实际需调用删除接口
        this.$message.success('删除成功！')
        this.getMenuData()
      }).catch(() => {
        this.$message.error('删除失败！')
      })
    },
    // 提交表单
    handleSubmit() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          // 转换数据类型
          const submitForm = {
            ...this.form,
            parentId: Number(this.form.parentId),
            menuType: Number(this.form.menuType),
            sort: Number(this.form.sort),
            status: Number(this.form.status)
          }
          if (this.isAdd) {
            // 新增（待对接接口）
            this.$message.success('新增成功！')
          } else {
            // 编辑（待对接接口）
            this.$message.success('编辑成功！')
          }
          this.dialogVisible = false
          this.getMenuData()
        }
      })
    }
  }
}
</script>

<style scoped>
.menu-list-container {
  padding: 20px;
}
</style>