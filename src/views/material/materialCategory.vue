<template>
  <PageContainer title="物料类型管理">
    <template #actions>
      <el-button type="primary" @click="handleAdd">
        <i class="el-icon-plus"></i> 新增类型
      </el-button>
      <el-button @click="handleBatchExport">
        <i class="el-icon-download"></i> 导出类型
      </el-button>
    </template>

    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" ref="searchForm" label-width="100px">
        <el-form-item label="类型名称">
          <el-input 
            v-model="searchForm.name" 
            placeholder="请输入类型名称" 
            clearable 
            style="width: 200px"
          ></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select 
            v-model="searchForm.status" 
            placeholder="请选择状态" 
            clearable 
            style="width: 160px"
          >
            <el-option label="启用" value="enabled"></el-option>
            <el-option label="禁用" value="disabled"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="list-card" shadow="hover" style="margin-top: 15px;">
      <el-table 
        :data="categoryList" 
        border 
        v-loading="loading" 
        element-loading-text="加载中..." 
        fit
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center"></el-table-column>
        <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
        <el-table-column prop="name" label="类型名称" align="center" sortable></el-table-column>
        <el-table-column 
          prop="parentName" 
          label="父级类型" 
          width="160" 
          align="center"
        >
          <template slot-scope="scope">
            {{ scope.row.parentName || '无' }}
          </template>
        </el-table-column>
        <el-table-column 
          prop="materialCount" 
          label="物料数量" 
          width="100" 
          align="center"
          sortable
        ></el-table-column>
        <el-table-column 
          prop="sortOrder" 
          label="排序号" 
          width="100" 
          align="center"
          sortable
        ></el-table-column>
        <el-table-column 
          prop="status" 
          label="状态" 
          width="100" 
          align="center"
        >
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'enabled' ? 'success' : 'danger'">
              {{ scope.row.status === 'enabled' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column 
          prop="createTime" 
          label="创建时间" 
          width="180" 
          align="center"
          sortable
        ></el-table-column>
        <el-table-column 
          label="操作" 
          width="200" 
          align="center"
        >
          <template slot-scope="scope">
            <el-button 
              type="text" 
              size="small" 
              @click="handleView(scope.row)"
              icon="el-icon-view"
            ></el-button>
            <el-button 
              type="text" 
              size="small" 
              @click="handleEdit(scope.row)"
              icon="el-icon-edit"
            ></el-button>
            <el-button 
              type="text" 
              size="small" 
              @click="handleDelete(scope.row)"
              icon="el-icon-delete"
              style="color: #F56C6C"
              :disabled="scope.row.materialCount > 0"
            ></el-button>
            <el-button 
              type="text" 
              size="small" 
              @click="handleToggleStatus(scope.row)"
              icon="el-icon-refresh"
            >
              {{ scope.row.status === 'enabled' ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页控件 -->
      <div class="pagination-container">
        <el-pagination 
          :current-page="pageNum" 
          :page-size="pageSize" 
          :total="total" 
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper" 
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        ></el-pagination>
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog 
      :title="dialogTitle" 
      :visible.sync="dialogVisible" 
      width="500px" 
      :close-on-click-modal="false"
    >
      <el-form 
        ref="categoryForm" 
        :model="categoryForm" 
        :rules="rules" 
        label-width="120px"
        size="medium"
      >
        <el-form-item label="类型名称" prop="name">
          <el-input 
            v-model="categoryForm.name" 
            placeholder="请输入类型名称"
            maxlength="50"
          ></el-input>
        </el-form-item>
        <el-form-item label="父级类型" prop="parentId">
          <el-select 
            v-model="categoryForm.parentId" 
            placeholder="请选择父级类型（可选）"
            clearable
          >
            <el-option 
              v-for="item in parentCategoryList" 
              :key="item.id" 
              :label="item.name" 
              :value="item.id"
              :disabled="categoryForm.id && item.id === categoryForm.id"
            ></el-option>
          </el-select>
          <el-tooltip 
            effect="dark" 
            content="不能选择自身作为父级类型" 
            placement="top"
            v-if="categoryForm.id"
          >
            <i class="el-icon-info"></i>
          </el-tooltip>
        </el-form-item>
        <el-form-item label="排序号" prop="sortOrder">
          <el-input 
            v-model.number="categoryForm.sortOrder" 
            placeholder="数字越小越靠前"
            type="number"
            min="0"
          ></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="categoryForm.status">
            <el-radio label="enabled">启用</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input 
            v-model="categoryForm.remark" 
            placeholder="请输入备注信息"
            type="textarea"
            rows="3"
            maxlength="200"
          ></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDialogSubmit">确定</el-button>
      </div>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog 
      title="类型详情" 
      :visible.sync="viewDialogVisible" 
      width="500px" 
      :close-on-click-modal="false"
      :show-close="true"
    >
      <el-descriptions column="1" border>
        <el-descriptions-item label="类型名称">{{ viewData.name }}</el-descriptions-item>
        <el-descriptions-item label="父级类型">{{ viewData.parentName || '无' }}</el-descriptions-item>
        <el-descriptions-item label="物料数量">{{ viewData.materialCount }}</el-descriptions-item>
        <el-descriptions-item label="排序号">{{ viewData.sortOrder }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="viewData.status === 'enabled' ? 'success' : 'danger'">
            {{ viewData.status === 'enabled' ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ viewData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{ viewData.createBy || '未知' }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ viewData.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <div slot="footer">
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>

    <!-- 批量删除确认对话框 -->
    <el-dialog 
      title="批量删除确认" 
      :visible.sync="batchDeleteDialogVisible" 
      width="400px" 
      :close-on-click-modal="false"
    >
      <div class="dialog-content">
        <i class="el-icon-warning-outline warning-icon"></i>
        <p>您确定要删除选中的 {{ selectedIds.length }} 个物料类型吗？</p>
        <p class="warning-text">此操作不可撤销，且仅能删除无下属物料的类型！</p>
      </div>
      <div slot="footer">
        <el-button @click="batchDeleteDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmBatchDelete">确定删除</el-button>
      </div>
    </el-dialog>
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import { 
  getCategoryList, 
  getCategoryById,
  saveCategory,
  updateCategory,
  deleteCategory,
  batchDeleteCategory,
  updateCategoryStatus,
  exportCategoryList
} from '@/api/material'
import { Message, MessageBox } from 'element-ui'
import { formatDateTime } from '@/utils/format.js'

export default {
  components: { PageContainer },
  name: 'materialCategory',
  data() {
    return {
      // 搜索表单
      searchForm: {
        name: '',
        status: ''
      },
      // 类型列表数据
      categoryList: [],
      // 父级类型列表（用于下拉选择）
      parentCategoryList: [],
      // 分页参数
      loading: false,
      total: 0,
      pageNum: 1,
      pageSize: 10,
      // 选中的ID
      selectedIds: [],
      // 对话框控制
      dialogVisible: false,
      dialogTitle: '新增类型',
      viewDialogVisible: false,
      batchDeleteDialogVisible: false,
      // 表单数据
      categoryForm: {
        id: null,
        name: '',
        parentId: '',
        sortOrder: 0,
        status: 'enabled',
        remark: ''
      },
      // 查看详情数据
      viewData: {},
      // 表单验证规则
      rules: {
        name: [
          { required: true, message: '请输入类型名称', trigger: 'blur' },
          { max: 50, message: '类型名称长度不能超过50个字符', trigger: 'blur' }
        ],
        sortOrder: [
          { required: true, message: '请输入排序号', trigger: 'blur' },
          { type: 'number', min: 0, message: '排序号必须为非负整数', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    this.getCategoryList()
    this.getParentCategoryList()
  },
  methods: {
    // 获取类型列表
    getCategoryList() {
      this.loading = true
      const params = {
        name: this.searchForm.name,
        status: this.searchForm.status,
        pageNum: this.pageNum,
        pageSize: this.pageSize
      }

      getCategoryList(params).then(res => {
        this.loading = false
        if (res.code === 200 && res.data) {
          this.categoryList = res.data.records || []
          this.total = res.data.total || 0
        } else {
          this.categoryList = []
          this.total = 0
        }
      }).catch(err => {
        this.loading = false
        this.categoryList = []
        this.total = 0
        console.error('获取物料类型列表失败:', err)
        Message.error('获取物料类型列表失败')
      })
    },

    // 获取父级类型列表（全部，用于下拉选择）
    getParentCategoryList() {
      getCategoryList({ pageSize: 1000 }).then(res => {
        if (res.code === 200 && res.data) {
          this.parentCategoryList = res.data.records || []
        }
      }).catch(err => {
        console.error('获取父级类型列表失败:', err)
      })
    },

    // 搜索
    handleSearch() {
      this.pageNum = 1
      this.getCategoryList()
    },

    // 重置
    handleReset() {
      this.$refs.searchForm.resetFields()
      this.pageNum = 1
      this.getCategoryList()
    },

    // 分页大小变化
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.getCategoryList()
    },

    // 页码变化
    handleCurrentChange(val) {
      this.pageNum = val
      this.getCategoryList()
    },

    // 选择框变化
    handleSelectionChange(selection) {
      this.selectedIds = selection.map(item => item.id)
    },

    // 新增类型
    handleAdd() {
      this.dialogTitle = '新增类型'
      this.categoryForm = {
        id: null,
        name: '',
        parentId: '',
        sortOrder: 0,
        status: 'enabled',
        remark: ''
      }
      this.dialogVisible = true
      // 重置表单验证
      this.$nextTick(() => {
        this.$refs.categoryForm.clearValidate()
      })
    },

    // 编辑类型
    handleEdit(row) {
      this.dialogTitle = '编辑类型'
      this.categoryForm = { ...row }
      this.dialogVisible = true
      // 重置表单验证
      this.$nextTick(() => {
        this.$refs.categoryForm.clearValidate()
      })
    },

    // 查看详情
    handleView(row) {
      getCategoryById(row.id).then(res => {
        if (res.code === 200 && res.data) {
          this.viewData = res.data
          this.viewDialogVisible = true
        } else {
          Message.error('获取类型详情失败')
        }
      }).catch(err => {
        console.error('获取类型详情失败:', err)
        Message.error('获取类型详情失败')
      })
    },

    // 删除单个类型
    handleDelete(row) {
      if (row.materialCount > 0) {
        Message.warning('该类型下存在物料，不能删除')
        return
      }

      MessageBox.confirm(
        `确定要删除类型【${row.name}】吗？`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        deleteCategory(row.id).then(() => {
          Message.success('删除成功')
          this.getCategoryList()
        }).catch(err => {
          Message.error('删除失败：' + err.message)
        })
      }).catch(() => {
        // 取消删除
      })
    },

    // 批量删除
    handleBatchDelete() {
      if (this.selectedIds.length === 0) {
        return
      }
      this.batchDeleteDialogVisible = true
    },

    // 确认批量删除
    confirmBatchDelete() {
      batchDeleteCategory(this.selectedIds).then(() => {
        Message.success('批量删除成功')
        this.batchDeleteDialogVisible = false
        this.getCategoryList()
      }).catch(err => {
        Message.error('批量删除失败：' + err.message)
      })
    },

    // 切换启用/禁用状态
    handleToggleStatus(row) {
      const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
      const confirmText = row.status === 'enabled' ? '禁用' : '启用'
      
      MessageBox.confirm(
        `确定要${confirmText}类型【${row.name}】吗？`,
        '状态变更确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        updateCategoryStatus(row.id, newStatus).then(() => {
          Message.success(`${confirmText}成功`)
          this.getCategoryList()
        }).catch(err => {
          Message.error(`${confirmText}失败：` + err.message)
        })
      }).catch(() => {
        // 取消操作
      })
    },

    // 对话框提交
    handleDialogSubmit() {
      this.$refs.categoryForm.validate(valid => {
        if (valid) {
          // 检查是否选择了自身作为父级
          if (this.categoryForm.id && this.categoryForm.parentId === this.categoryForm.id) {
            Message.warning('不能选择自身作为父级类型')
            return
          }

          const apiMethod = this.categoryForm.id ? updateCategory : saveCategory
          apiMethod(this.categoryForm).then(res => {
            if (res.code === 200) {
              Message.success(this.categoryForm.id ? '更新成功' : '新增成功')
              this.dialogVisible = false
              this.getCategoryList()
              this.getParentCategoryList() // 刷新父级类型列表
            } else {
              Message.error(res.msg || (this.categoryForm.id ? '更新失败' : '新增失败'))
            }
          }).catch(err => {
            console.error('提交失败:', err)
            Message.error(this.categoryForm.id ? '更新失败' : '新增失败')
          })
        }
      })
    },

    // 批量导出
    handleBatchExport() {
      const params = { ...this.searchForm }
      
      exportCategoryList(params).then(res => {
        // 处理文件下载
        const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `物料类型列表_${formatDateTime(new Date(), 'yyyyMMddHHmmss')}.xlsx`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        Message.success('导出成功')
      }).catch(err => {
        console.error('导出失败:', err)
        Message.error('导出失败')
      })
    }
  }
}
</script>

<style scoped>
.search-card {
  padding: 15px 20px;
}

.list-card {
  padding: 15px 0;
}

.pagination-container {
  margin-top: 15px;
  padding: 0 20px;
  text-align: right;
}

.dialog-content {
  padding: 10px 0;
}

.warning-icon {
  color: #e6a23c;
  font-size: 24px;
  vertical-align: middle;
  margin-right: 10px;
}

.warning-text {
  color: #f56c6c;
  margin-top: 10px;
}

::v-deep .el-descriptions__body {
  padding-top: 10px !important;
}

::v-deep .el-descriptions-item__content {
  padding: 12px 10px !important;
}
</style>
