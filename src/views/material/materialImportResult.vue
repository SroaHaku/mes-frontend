<template>
  <PageContainer title="批量导入结果">
    <el-card class="result-card" shadow="hover">
      <!-- 导入结果概览 -->
      <div class="result-overview">
        <div class="overview-item total">
          <div class="number">{{ totalCount }}</div>
          <div class="label">总条数</div>
        </div>
        <div class="overview-item success">
          <div class="number">{{ successCount }}</div>
          <div class="label">成功条数</div>
        </div>
        <div class="overview-item error">
          <div class="number">{{ errorCount }}</div>
          <div class="label">失败条数</div>
        </div>
        <div class="overview-item time">
          <div class="number">{{ importTime }}</div>
          <div class="label">导入时间</div>
        </div>
      </div>
      
      <el-divider></el-divider>
      
      <!-- 结果详情标签页 -->
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="成功列表" name="success">
          <el-table
            :data="successList"
            border
            fit
            size="mini"
          >
            <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
            <el-table-column prop="materialCode" label="物料编码" width="140" align="center"></el-table-column>
            <el-table-column prop="materialName" label="物料名称" align="center"></el-table-column>
            <el-table-column prop="categoryName" label="物料类型" width="140" align="center"></el-table-column>
            <el-table-column prop="specification" label="规格型号" width="160" align="center"></el-table-column>
            <el-table-column prop="unit" label="单位" width="80" align="center"></el-table-column>
          </el-table>
          
          <div v-if="successList.length === 0" class="empty-message">
            <el-empty description="没有成功导入的记录"></el-empty>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="失败列表" name="error">
          <el-table
            :data="errorList"
            border
            fit
            size="mini"
          >
            <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
            <el-table-column prop="rowNum" label="Excel行号" width="100" align="center"></el-table-column>
            <el-table-column prop="materialCode" label="物料编码" width="140" align="center"></el-table-column>
            <el-table-column prop="materialName" label="物料名称" align="center"></el-table-column>
            <el-table-column prop="errorMsg" label="失败原因" align="center" class-name="error-msg">
              <template slot-scope="scope">
                <el-tooltip effect="dark" :content="scope.row.errorMsg" placement="top">
                  <div class="error-text">{{ scope.row.errorMsg }}</div>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" align="center">
              <template slot-scope="scope">
                <el-button
                  type="text"
                  size="mini"
                  @click="handleViewErrorDetail(scope.row)"
                  icon="el-icon-view"
                >
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <div v-if="errorList.length === 0" class="empty-message">
            <el-empty description="没有失败的记录"></el-empty>
          </div>
        </el-tab-pane>
      </el-tabs>
      
      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button
          type="warning"
          @click="handleDownloadErrorData"
          :disabled="errorCount === 0"
        >
          <i class="el-icon-download"></i> 下载错误数据
        </el-button>
        <el-button
          @click="handleReImport"
        >
          <i class="el-icon-refresh"></i> 重新导入
        </el-button>
        <el-button
          type="primary"
          @click="handleReturnList"
        >
          <i class="el-icon-back"></i> 返回物料列表
        </el-button>
      </div>
    </el-card>
    
    <!-- 错误详情对话框 -->
    <el-dialog
      title="错误详情"
      :visible.sync="errorDetailVisible"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-descriptions column="1" border>
        <el-descriptions-item label="Excel行号">{{ currentErrorData.rowNum }}</el-descriptions-item>
        <el-descriptions-item label="物料编码">{{ currentErrorData.materialCode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="物料名称">{{ currentErrorData.materialName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="物料类型">{{ currentErrorData.categoryName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="规格型号">{{ currentErrorData.specification || '-' }}</el-descriptions-item>
        <el-descriptions-item label="计量单位">{{ currentErrorData.unit || '-' }}</el-descriptions-item>
        <el-descriptions-item label="安全库存">{{ currentErrorData.safetyStock || '-' }}</el-descriptions-item>
        <el-descriptions-item label="是否关键物料">
          {{ currentErrorData.isCritical ? '是' : '否' }}
        </el-descriptions-item>
        <el-descriptions-item label="失败原因" label-class-name="error-label">
          <span class="error-reason">{{ currentErrorData.errorMsg }}</span>
        </el-descriptions-item>
      </el-descriptions>
      <div slot="footer">
        <el-button @click="errorDetailVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import { getImportResult, downloadErrorData } from '@/api/material'
import { Message } from 'element-ui'

export default {
  components: { PageContainer },
  name: 'materialImportResult',
  data() {
    return {
      // 导入结果数据
      importResult: null,
      totalCount: 0,
      successCount: 0,
      errorCount: 0,
      importTime: '',
      successList: [],
      errorList: [],
      // 标签页
      activeTab: 'success',
      // 错误详情
      errorDetailVisible: false,
      currentErrorData: {},
      // 导入任务ID
      taskId: ''
    }
  },
  created() {
    // 获取路由参数中的任务ID
    this.taskId = this.$route.query.taskId
    if (!this.taskId) {
      Message.error('缺少导入任务ID')
      setTimeout(() => {
        this.$router.push('/materialList')
      }, 1500)
      return
    }
    
    this.getImportResultData()
  },
  methods: {
    // 获取导入结果数据
    getImportResultData() {
      getImportResult(this.taskId).then(res => {
        if (res.code === 200 && res.data) {
          this.importResult = res.data
          this.totalCount = res.data.totalCount || 0
          this.successCount = res.data.successCount || 0
          this.errorCount = res.data.errorCount || 0
          this.importTime = res.data.importTime || ''
          this.successList = res.data.successList || []
          this.errorList = res.data.errorList || []
          
          // 如果有错误，默认显示错误标签页
          if (this.errorCount > 0) {
            this.activeTab = 'error'
          }
        } else {
          Message.error('获取导入结果失败')
          setTimeout(() => {
            this.$router.push('/materialList')
          }, 1500)
        }
      }).catch(err => {
        console.error('获取导入结果失败:', err)
        Message.error('获取导入结果失败')
        setTimeout(() => {
          this.$router.push('/materialList')
        }, 1500)
      })
    },
    
    // 查看错误详情
    handleViewErrorDetail(row) {
      this.currentErrorData = { ...row }
      this.errorDetailVisible = true
    },
    
    // 下载错误数据
    handleDownloadErrorData() {
      downloadErrorData(this.taskId).then(res => {
        // 处理文件下载
        const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `物料导入错误数据_${new Date().getTime()}.xlsx`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        Message.success('错误数据下载成功')
      }).catch(err => {
        console.error('下载错误数据失败:', err)
        Message.error('下载错误数据失败')
      })
    },
    
    // 重新导入
    handleReImport() {
      this.$router.push({
        path: '/materialList',
        query: { reImport: true }
      })
    },
    
    // 返回物料列表
    handleReturnList() {
      this.$router.push('/materialList')
    }
  }
}
</script>

<style scoped>
.result-card {
  padding: 20px;
}

.result-overview {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.overview-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 20px;
  min-width: 120px;
}

.overview-item .number {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 5px;
}

.overview-item.total .number {
  color: #1890ff;
}

.overview-item.success .number {
  color: #67c23a;
}

.overview-item.error .number {
  color: #f56c6c;
}

.overview-item.time .number {
  color: #909399;
  font-size: 16px;
}

.overview-item .label {
  color: #606266;
  font-size: 14px;
}

.action-buttons {
  margin-top: 20px;
  text-align: right;
}

.action-buttons .el-button {
  margin-left: 10px;
}

.empty-message {
  padding: 40px 0;
  text-align: center;
}

.error-msg {
  max-width: 300px;
}

.error-text {
  color: #f56c6c;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

::v-deep .error-label {
  color: #f56c6c !important;
}

.error-reason {
  color: #f56c6c;
  word-break: break-all;
}

::v-deep .el-descriptions__body {
  padding-top: 10px !important;
}

::v-deep .el-descriptions-item__content {
  padding: 12px 10px !important;
}
</style>
