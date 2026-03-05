<template>
  <PageContainer title="库存变动记录">
    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" ref="searchForm" label-width="100px">
        <el-form-item label="物料信息">
          <el-select
            v-model="searchForm.materialId"
            placeholder="请选择物料"
            clearable
            filterable
            remote
            :remote-method="remoteSearchMaterial"
            :loading="materialLoading"
            style="width: 300px"
          >
            <el-option
              v-for="item in materialOptions"
              :key="item.id"
              :label="`${item.materialCode} - ${item.materialName}`"
              :value="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="变动类型">
          <el-select
            v-model="searchForm.changeType"
            placeholder="请选择变动类型"
            clearable
            style="width: 160px"
          >
            <el-option label="入库" value="in"></el-option>
            <el-option label="出库" value="out"></el-option>
            <el-option label="盘点调整" value="adjust"></el-option>
            <el-option label="库存初始化" value="init"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="操作时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            :default-time="['00:00:00', '23:59:59']"
          ></el-date-picker>
        </el-form-item>
        
        <el-form-item label="操作人">
          <el-input
            v-model="searchForm.operator"
            placeholder="请输入操作人"
            clearable
            style="width: 160px"
          ></el-input>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="list-card" shadow="hover" style="margin-top: 15px;">
      <div class="list-toolbar">
        <el-button type="primary" @click="handleBatchExport">
          <i class="el-icon-download"></i> 导出记录
        </el-button>
        <el-button @click="handleReturnMaterialList">
          <i class="el-icon-back"></i> 返回物料列表
        </el-button>
      </div>

      <el-table
        :data="stockLogList"
        border
        v-loading="loading"
        element-loading-text="加载中..."
        fit
        :row-class-name="tableRowClassName"
      >
        <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
        <el-table-column prop="materialCode" label="物料编码" width="140" align="center"></el-table-column>
        <el-table-column prop="materialName" label="物料名称" align="center">
          <template slot-scope="scope">
            <span class="link-type" @click="handleViewMaterial(scope.row.materialId)">
              {{ scope.row.materialName }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="specification" label="规格型号" width="160" align="center"></el-table-column>
        <el-table-column prop="changeType" label="变动类型" width="120" align="center">
          <template slot-scope="scope">
            <el-tag :type="getChangeTypeTagType(scope.row.changeType)">
              {{ getChangeTypeText(scope.row.changeType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="changeQuantity" label="变动数量" width="120" align="center">
          <template slot-scope="scope">
            <span :class="scope.row.changeQuantity >= 0 ? 'text-success' : 'text-danger'">
              {{ scope.row.changeQuantity >= 0 ? '+' : '' }}{{ scope.row.changeQuantity }} {{ scope.row.unit }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="stockAfterChange" label="变动后库存" width="140" align="center">
          <template slot-scope="scope">
            {{ scope.row.stockAfterChange }} {{ scope.row.unit }}
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="操作人" width="120" align="center"></el-table-column>
        <el-table-column prop="operateTime" label="操作时间" width="180" align="center" sortable></el-table-column>
        <el-table-column prop="remark" label="备注" align="center"></el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="handleViewDetail(scope.row)"
              icon="el-icon-view"
            ></el-button>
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

    <!-- 详情对话框 -->
    <el-dialog
      title="库存变动详情"
      :visible.sync="detailDialogVisible"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-descriptions column="1" border>
        <el-descriptions-item label="物料编码">{{ detailData.materialCode }}</el-descriptions-item>
        <el-descriptions-item label="物料名称">{{ detailData.materialName }}</el-descriptions-item>
        <el-descriptions-item label="规格型号">{{ detailData.specification || '-' }}</el-descriptions-item>
        <el-descriptions-item label="计量单位">{{ detailData.unit }}</el-descriptions-item>
        <el-descriptions-item label="变动类型">
          <el-tag :type="getChangeTypeTagType(detailData.changeType)">
            {{ getChangeTypeText(detailData.changeType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="变动前库存">
          {{ detailData.stockBeforeChange }} {{ detailData.unit }}
        </el-descriptions-item>
        <el-descriptions-item label="变动数量">
          <span :class="detailData.changeQuantity >= 0 ? 'text-success' : 'text-danger'">
            {{ detailData.changeQuantity >= 0 ? '+' : '' }}{{ detailData.changeQuantity }} {{ detailData.unit }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="变动后库存">
          {{ detailData.stockAfterChange }} {{ detailData.unit }}
        </el-descriptions-item>
        <el-descriptions-item label="操作人">{{ detailData.operator }}</el-descriptions-item>
        <el-descriptions-item label="操作时间">{{ detailData.operateTime }}</el-descriptions-item>
        <el-descriptions-item label="操作IP">{{ detailData.operateIp || '-' }}</el-descriptions-item>
        <el-descriptions-item label="关联单号">{{ detailData.referenceNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ detailData.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <div slot="footer">
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import { getStockLogList, getStockLogDetail, searchMaterial, exportStockLog } from '@/api/material'
import { Message } from 'element-ui'
import { formatDateTime } from '@/utils/format.js'

export default {
  components: { PageContainer },
  name: 'materialStockLog',
  data() {
    return {
      // 搜索表单
      searchForm: {
        materialId: '',
        changeType: '',
        dateRange: [],
        operator: ''
      },
      // 物料搜索相关
      materialOptions: [],
      materialLoading: false,
      // 库存记录列表
      stockLogList: [],
      loading: false,
      total: 0,
      pageNum: 1,
      pageSize: 10,
      // 详情对话框
      detailDialogVisible: false,
      detailData: {},
      // 从物料列表页带来的物料ID（用于默认筛选）
      fromMaterialId: ''
    }
  },
  created() {
    // 获取路由参数中的物料ID
    this.fromMaterialId = this.$route.query.materialId || ''
    if (this.fromMaterialId) {
      this.searchForm.materialId = this.fromMaterialId
    }
    
    // 默认查询近30天数据
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 30)
    this.searchForm.dateRange = [
      this.formatDate(startDate),
      this.formatDate(endDate)
    ]
    
    this.getStockLogList()
  },
  methods: {
    // 格式化日期
    formatDate(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    
    // 远程搜索物料
    remoteSearchMaterial(query) {
      if (query.length < 2) return
      
      this.materialLoading = true
      searchMaterial({ keyword: query, pageSize: 20 }).then(res => {
        this.materialLoading = false
        if (res.code === 200 && res.data) {
          this.materialOptions = res.data.records || []
        } else {
          this.materialOptions = []
        }
      }).catch(err => {
        this.materialLoading = false
        this.materialOptions = []
        console.error('搜索物料失败:', err)
      })
    },
    
    // 获取库存记录列表
    getStockLogList() {
      this.loading = true
      const params = {
        materialId: this.searchForm.materialId,
        changeType: this.searchForm.changeType,
        operator: this.searchForm.operator,
        pageNum: this.pageNum,
        pageSize: this.pageSize
      }
      
      // 处理日期范围
      if (this.searchForm.dateRange && this.searchForm.dateRange.length === 2) {
        params.startTime = `${this.searchForm.dateRange[0]} 00:00:00`
        params.endTime = `${this.searchForm.dateRange[1]} 23:59:59`
      }

      getStockLogList(params).then(res => {
        this.loading = false
        if (res.code === 200 && res.data) {
          this.stockLogList = res.data.records || []
          this.total = res.data.total || 0
        } else {
          this.stockLogList = []
          this.total = 0
        }
      }).catch(err => {
        this.loading = false
        this.stockLogList = []
        this.total = 0
        console.error('获取库存记录失败:', err)
        Message.error('获取库存记录失败')
      })
    },
    
    // 获取变动类型文本
    getChangeTypeText(type) {
      const typeMap = {
        'in': '入库',
        'out': '出库',
        'adjust': '盘点调整',
        'init': '库存初始化'
      }
      return typeMap[type] || '未知'
    },
    
    // 获取变动类型标签样式
    getChangeTypeTagType(type) {
      const typeMap = {
        'in': 'success',
        'out': 'primary',
        'adjust': 'warning',
        'init': 'info'
      }
      return typeMap[type] || 'default'
    },
    
    // 表格行样式
    tableRowClassName({ row }) {
      if (row.changeType === 'adjust') {
        return 'adjust-row'
      }
      return ''
    },
    
    // 搜索
    handleSearch() {
      this.pageNum = 1
      this.getStockLogList()
    },
    
    // 重置
    handleReset() {
      this.$refs.searchForm.resetFields()
      // 保留默认日期范围
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 30)
      this.searchForm.dateRange = [
        this.formatDate(startDate),
        this.formatDate(endDate)
      ]
      this.pageNum = 1
      this.getStockLogList()
    },
    
    // 分页大小变化
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.getStockLogList()
    },
    
    // 页码变化
    handleCurrentChange(val) {
      this.pageNum = val
      this.getStockLogList()
    },
    
    // 查看物料详情
    handleViewMaterial(materialId) {
      this.$router.push({
        path: '/materialDetail',
        query: { id: materialId }
      })
    },
    
    // 查看记录详情
    handleViewDetail(row) {
      getStockLogDetail(row.id).then(res => {
        if (res.code === 200 && res.data) {
          this.detailData = res.data
          this.detailDialogVisible = true
        } else {
          Message.error('获取记录详情失败')
        }
      }).catch(err => {
        console.error('获取记录详情失败:', err)
        Message.error('获取记录详情失败')
      })
    },
    
    // 导出记录
    handleBatchExport() {
      const params = {
        materialId: this.searchForm.materialId,
        changeType: this.searchForm.changeType,
        operator: this.searchForm.operator
      }
      
      // 处理日期范围
      if (this.searchForm.dateRange && this.searchForm.dateRange.length === 2) {
        params.startTime = `${this.searchForm.dateRange[0]} 00:00:00`
        params.endTime = `${this.searchForm.dateRange[1]} 23:59:59`
      }
      
      exportStockLog(params).then(res => {
        // 处理文件下载
        const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `库存变动记录_${formatDateTime(new Date(), 'yyyyMMddHHmmss')}.xlsx`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        Message.success('导出成功')
      }).catch(err => {
        console.error('导出失败:', err)
        Message.error('导出失败')
      })
    },
    
    // 返回物料列表
    handleReturnMaterialList() {
      if (this.fromMaterialId) {
        this.$router.push({
          path: '/materialList',
          query: { materialId: this.fromMaterialId }
        })
      } else {
        this.$router.push('/materialList')
      }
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
  justify-content: space-between;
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

.text-success {
  color: #67c23a;
}

.text-danger {
  color: #f56c6c;
}

::v-deep .adjust-row {
  background-color: #fff8e6 !important;
}

::v-deep .el-descriptions__body {
  padding-top: 10px !important;
}

::v-deep .el-descriptions-item__content {
  padding: 12px 10px !important;
}
</style>
