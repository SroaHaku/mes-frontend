<template>
  <PageContainer title="物料管理">
    <template #actions>
      <el-button type="primary" @click="handleAdd">
        <i class="el-icon-plus"></i> 新增物料
      </el-button>
      <el-button type="warning" @click="handleBatchImport">
        <i class="el-icon-upload2"></i> 批量导入
      </el-button>
      <el-button @click="handleBatchExport">
        <i class="el-icon-download"></i> 批量导出
      </el-button>
    </template>

    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" ref="searchForm" label-width="100px">
        <el-form-item label="物料编码">
          <el-input v-model="searchForm.materialCode" placeholder="请输入物料编码" clearable style="width: 200px"></el-input>
        </el-form-item>
        <el-form-item label="物料名称">
          <el-input v-model="searchForm.materialName" placeholder="请输入物料名称" clearable style="width: 200px"></el-input>
        </el-form-item>
        <el-form-item label="物料类型">
          <el-select v-model="searchForm.categoryId" placeholder="请选择物料类型" clearable style="width: 200px">
            <el-option v-for="category in categoryList" :key="category.id" :label="category.name"
              :value="category.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="物料状态">
          <el-select v-model="searchForm.status" placeholder="请选择物料状态" clearable style="width: 160px">
            <el-option label="在用" value="active"></el-option>
            <el-option label="停用" value="inactive"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select v-model="searchForm.stockStatus" placeholder="请选择库存状态" clearable style="width: 160px">
            <el-option label="库存正常" value="normal"></el-option>
            <el-option label="库存预警" value="alert"></el-option>
            <el-option label="无库存" value="empty"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 列表展示区域 -->
    <el-card class="list-card" shadow="hover" style="margin-top: 15px;">
      <div class="list-toolbar">
        <el-button type="danger" size="mini" @click="handleBatchDelete" :disabled="selectedIds.length === 0">
          <i class="el-icon-delete"></i> 删除
        </el-button>
        <el-checkbox v-model="showCriticalOnly" @change="handleShowCriticalChange" style="margin-left: 15px;">
          仅显示关键物料
        </el-checkbox>
      </div>

      <el-table :data="filteredMaterialList" border v-loading="loading" element-loading-text="加载中..." fit
        @selection-change="handleSelectionChange" :row-class-name="tableRowClassName">
        <el-table-column type="selection" width="55" align="center"></el-table-column>
        <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
        <el-table-column prop="materialCode" label="物料编码" width="140" align="center" sortable></el-table-column>
        <el-table-column prop="materialName" label="物料名称" align="center" sortable>
          <template slot-scope="scope">
            <span class="link-type" @click="handleView(scope.row)">
              {{ scope.row.materialName }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="物料类型" width="140" align="center"></el-table-column>
        <el-table-column prop="specification" label="规格型号" align="center"></el-table-column>
        <el-table-column prop="unit" label="单位" width="80" align="center"></el-table-column>
        <el-table-column prop="stockQuantity" label="库存数量" width="110" align="center" sortable>
          <template slot-scope="scope">
            <span :class="getStockClass(scope.row)">{{ scope.row.stockQuantity }} {{ scope.row.unit }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="物料状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">
              {{ scope.row.status === 'active' ? '在用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isCritical" label="物料类型" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.isCritical ? 'warning' : 'info'">
              {{ scope.row.isCritical ? '关键' : '普通' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="180" align="center" sortable></el-table-column>
        <el-table-column label="操作" width="200" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="handleView(scope.row)" icon="el-icon-view"></el-button>
            <el-button type="text" size="small" @click="handleEdit(scope.row)" icon="el-icon-edit"></el-button>
            <el-button type="text" size="small" @click="handleDelete(scope.row)" icon="el-icon-delete"
              style="color: #F56C6C"></el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页控件 -->
      <div class="pagination-container">
        <el-pagination :current-page="pageNum" :page-size="pageSize" :total="total" :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper" @size-change="handleSizeChange"
          @current-change="handleCurrentChange"></el-pagination>
      </div>
    </el-card>

    <!-- 批量导入对话框 -->
    <el-dialog title="批量导入物料" :visible.sync="importDialogVisible" width="500px" :close-on-click-modal="false">
      <div class="import-container">
        <el-upload class="upload-demo" action="" :http-request="handleFileUpload" :on-success="handleUploadSuccess"
          :on-error="handleUploadError" :before-upload="beforeUpload" :file-list="fileList" :auto-upload="false"
          ref="upload">
          <el-button slot="trigger" size="small" type="primary">选择Excel文件</el-button>
          <div slot="tip" class="el-upload__tip">
            支持.xlsx格式文件，<a href="#" @click.prevent="downloadTemplate">下载导入模板</a>
          </div>
        </el-upload>
        <div class="upload-progress" v-if="uploadProgress > 0 && uploadProgress < 100">
          <el-progress :percentage="uploadProgress" stroke-width="2"></el-progress>
        </div>
      </div>
      <div slot="footer">
        <el-button @click="importDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="$refs.upload.submit()" :disabled="fileList.length === 0">
          开始导入
        </el-button>
      </div>
    </el-dialog>

    <!-- 批量删除确认对话框 -->
    <el-dialog title="批量删除确认" :visible.sync="batchDeleteDialogVisible" width="400px" :close-on-click-modal="false">
      <div class="dialog-content">
        <i class="el-icon-warning-outline warning-icon"></i>
        <p>您确定要删除选中的 {{ selectedIds.length }} 条物料吗？</p>
        <p class="warning-text">此操作不可撤销，删除后相关数据将一并删除！</p>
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
  getMaterialList,
  deleteMaterial,
  batchDeleteMaterial,
  exportMaterialList,
  getMaterialCategory,
  importMaterial
} from '@/api/material'
import { Message, MessageBox } from 'element-ui'
import { formatDateTime } from '@/utils/format.js'

export default {
  components: { PageContainer },
  name: 'materialList',
  data() {
    return {
      // 搜索筛选表单
      searchForm: {
        materialCode: '',
        materialName: '',
        categoryId: '',
        status: '',
        stockStatus: ''
      },
      // 物料列表数据
      materialList: [],
      filteredMaterialList: [],
      loading: false,
      total: 0,
      pageNum: 1,
      pageSize: 10,
      // 物料类型列表
      categoryList: [],
      // 选中的物料ID
      selectedIds: [],
      // 仅显示关键物料
      showCriticalOnly: false,
      // 对话框控制
      importDialogVisible: false,
      batchDeleteDialogVisible: false,
      // 导入相关
      fileList: [],
      uploadProgress: 0
    }
  },
  created() {
    this.getMaterialCategoryList()
    this.getMaterialList()
  },
  watch: {
    showCriticalOnly() {
      this.filterMaterialList()
    },
    materialList() {
      this.filterMaterialList()
    }
  },
  methods: {
    // 获取物料类型列表
    getMaterialCategoryList() {
      getMaterialCategory().then(res => {
        if (res.code === 200 && res.data) {
          this.categoryList = res.data
        }
      }).catch(err => {
        console.error('获取物料类型失败:', err)
        Message.error('获取物料类型失败')
      })
    },

    // 获取物料列表
    getMaterialList() {
      this.loading = true
      const params = {
        materialCode: this.searchForm.materialCode,
        materialName: this.searchForm.materialName,
        categoryId: this.searchForm.categoryId,
        status: this.searchForm.status,
        stockStatus: this.searchForm.stockStatus,
        pageNum: this.pageNum,
        pageSize: this.pageSize
      }

      getMaterialList(params).then(res => {
        this.loading = false
        if (res.code === 200 && res.data) {
          this.materialList = res.data.records || []
          this.total = res.data.total || 0
          this.filterMaterialList()
        } else {
          this.materialList = []
          this.total = 0
        }
      }).catch(err => {
        this.loading = false
        this.materialList = []
        this.total = 0
        console.error('获取物料列表失败:', err)
        Message.error('获取物料列表失败')
      })
    },

    // 筛选物料列表（根据是否仅显示关键物料）
    filterMaterialList() {
      if (this.showCriticalOnly) {
        this.filteredMaterialList = this.materialList.filter(item => item.isCritical)
      } else {
        this.filteredMaterialList = [...this.materialList]
      }
    },

    // 表格行样式
    tableRowClassName({ row }) {
      if (row.stockAlert) {
        return 'warning-row'
      }
      if (row.stockQuantity <= 0) {
        return 'danger-row'
      }
      return ''
    },

    // 获取库存文字样式
    getStockClass(row) {
      if (row.stockQuantity <= 0) {
        return 'text-danger'
      } else if (row.stockAlert) {
        return 'text-warning'
      }
      return ''
    },

    // 选择框变化
    handleSelectionChange(selection) {
      this.selectedIds = selection.map(item => item.id)
    },

    // 搜索
    handleSearch() {
      this.pageNum = 1
      this.getMaterialList()
    },

    // 重置
    handleReset() {
      this.$refs.searchForm.resetFields()
      this.pageNum = 1
      this.getMaterialList()
    },

    // 仅显示关键物料切换
    handleShowCriticalChange() {
      this.pageNum = 1
      this.getMaterialList()
    },

    // 分页大小变化
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.getMaterialList()
    },

    // 页码变化
    handleCurrentChange(val) {
      this.pageNum = val
      this.getMaterialList()
    },

    // 查看物料详情
    handleView(row) {
      this.$router.push({
        path: '/material/materialDetail',
        query: { id: row.id }
      })
    },

    // 新增物料
    handleAdd() {
      this.$router.push('/material/materialEdit')
    },

    // 编辑物料
    handleEdit(row) {
      this.$router.push({
        path: '/material/materialEdit',
        query: { id: row.id }
      })
    },

    // 删除单个物料
    handleDelete(row) {
      MessageBox.confirm(
        `确定要删除物料【${row.materialName}】吗？`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        deleteMaterial(row.id).then(() => {
          Message.success('删除成功')
          this.getMaterialList()
        }).catch(err => {
          Message.error('删除失败：' + err.message)
        })
      }).catch(() => {
        // 取消删除
      })
    },

    // 批量删除
    handleBatchDelete() {
      this.batchDeleteDialogVisible = true
    },

    // 确认批量删除
    confirmBatchDelete() {
      batchDeleteMaterial(this.selectedIds).then(() => {
        Message.success('批量删除成功')
        this.batchDeleteDialogVisible = false
        this.getMaterialList()
      }).catch(err => {
        Message.error('批量删除失败：' + err.message)
      })
    },

    // 批量导入
    handleBatchImport() {
      this.importDialogVisible = true
      this.fileList = []
      this.uploadProgress = 0
    },

    // 下载导入模板
    downloadTemplate() {
      // 实际项目中应调用后端接口下载模板
      Message.success('模板下载中...')
    },

    // 文件上传前校验
    beforeUpload(file) {
      const isXLSX = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isXLSX) {
        Message.error('上传文件只能是.xlsx格式!')
        return false
      }
      if (!isLt2M) {
        Message.error('上传文件大小不能超过 2MB!')
        return false
      }
      return true
    },

    // 处理文件上传
    handleFileUpload(params) {
      const formData = new FormData()
      formData.append('file', params.file)

      // 模拟上传进度
      this.uploadProgress = 0
      const timer = setInterval(() => {
        this.uploadProgress += 10
        if (this.uploadProgress >= 100) {
          clearInterval(timer)
        }
      }, 300)

      importMaterial(formData).then(res => {
        clearInterval(timer)
        this.uploadProgress = 100
        params.onSuccess(res)
      }).catch(err => {
        clearInterval(timer)
        params.onError(err)
      })
    },

    // 上传成功
    handleUploadSuccess(res) {
      if (res.code === 200) {
        Message.success('导入成功')
        this.importDialogVisible = false
        this.getMaterialList()
      } else {
        Message.error('导入失败：' + (res.msg || '未知错误'))
      }
    },

    // 上传失败
    handleUploadError(err) {
      this.uploadProgress = 0
      Message.error('导入失败：' + (err.message || '网络错误'))
    },

    handleBatchExport() {
      console.log('开始执行批量导出操作');
      const params = { ...this.searchForm, showCriticalOnly: this.showCriticalOnly };
      console.log('导出参数:', params);

      exportMaterialList(params)
        .then(response => {
          console.log('导出响应状态:', response.status); // 应显示200
          console.log('文件大小:', response.data.size, '字节');

          // 验证响应是否成功
          if (response.status !== 200) {
            Message.error(`导出失败：服务器返回状态码${response.status}`);
            return;
          }

          // 验证文件流是否有效
          if (!(response.data instanceof Blob) || response.data.size <= 0) {
            Message.error('导出失败：文件数据无效');
            return;
          }

          // 触发下载
          const fileName = `物料列表_${formatDateTime(new Date(), 'yyyyMMddHHmmss')}.xlsx`;
          const url = URL.createObjectURL(response.data);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            URL.revokeObjectURL(url);
            document.body.removeChild(a);
          }, 100);
          Message.success('导出成功');
        })
        .catch(err => {
          console.error('导出失败:', err);
          Message.error('导出失败：' + err.message);
        });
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

.list-toolbar {
  padding: 0 20px 15px;
  display: flex;
  align-items: center;
}

.pagination-container {
  margin-top: 15px;
  padding: 0 20px;
  text-align: right;
}

.link-type {
  color: #1890ff;
  cursor: pointer;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}

::v-deep .warning-row {
  background-color: #fff8e6 !important;
}

::v-deep .danger-row {
  background-color: #fff1f0 !important;
}

.import-container {
  padding: 10px 0;
}

.upload-progress {
  margin-top: 15px;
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
</style>
