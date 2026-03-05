<template>
  <PageContainer title="物料库存预警">
    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" ref="searchForm" label-width="100px">
        <el-form-item label="预警级别">
          <el-select
            v-model="searchForm.alertLevel"
            placeholder="请选择预警级别"
            clearable
            style="width: 160px"
          >
            <el-option label="紧急预警" value="critical"></el-option>
            <el-option label="一般预警" value="normal"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="物料类型">
          <el-select
            v-model="searchForm.categoryId"
            placeholder="请选择物料类型"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="category in categoryList"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            ></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="所属仓库">
          <el-select
            v-model="searchForm.warehouseId"
            placeholder="请选择所属仓库"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="warehouse in warehouseList"
              :key="warehouse.id"
              :label="warehouse.name"
              :value="warehouse.id"
            ></el-option>
          </el-select>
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
          <i class="el-icon-download"></i> 导出预警列表
        </el-button>
        <el-button type="success" @click="handleBatchPurchase" :disabled="selectedIds.length === 0">
          <i class="el-icon-shopping-cart"></i> 批量采购
        </el-button>
      </div>

      <el-table
        :data="alertList"
        border
        v-loading="loading"
        element-loading-text="加载中..."
        fit
        @selection-change="handleSelectionChange"
        :row-class-name="tableRowClassName"
      >
        <el-table-column type="selection" width="55" align="center"></el-table-column>
        <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
        <el-table-column label="预警级别" width="120" align="center">
          <template slot-scope="scope">
            <div class="alert-level">
              <span :class="['alert-icon', scope.row.alertLevel === 'critical' ? 'critical' : 'normal']">
                {{ scope.row.alertLevel === 'critical' ? '🔴' : '🟡' }}
              </span>
              <span :class="scope.row.alertLevel === 'critical' ? 'critical-text' : 'normal-text'">
                {{ scope.row.alertLevel === 'critical' ? '紧急预警' : '一般预警' }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="materialCode" label="物料编码" width="140" align="center"></el-table-column>
        <el-table-column prop="materialName" label="物料名称" align="center">
          <template slot-scope="scope">
            <span class="link-type" @click="handleViewMaterial(scope.row)">
              {{ scope.row.materialName }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="specification" label="规格型号" width="160" align="center"></el-table-column>
        <el-table-column prop="categoryName" label="物料类型" width="140" align="center"></el-table-column>
        <el-table-column prop="warehouseName" label="所属仓库" width="140" align="center"></el-table-column>
        <el-table-column prop="currentStock" label="当前库存" width="120" align="center">
          <template slot-scope="scope">
            <span :class="scope.row.alertLevel === 'critical' ? 'text-danger' : 'text-warning'">
              {{ scope.row.currentStock }} {{ scope.row.unit }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="safetyStock" label="安全库存" width="120" align="center">
          <template slot-scope="scope">
            {{ scope.row.safetyStock }} {{ scope.row.unit }}
          </template>
        </el-table-column>
        <el-table-column prop="shortageQuantity" label="缺口数量" width="120" align="center">
          <template slot-scope="scope">
            <span class="shortage-text">
              {{ scope.row.shortageQuantity }} {{ scope.row.unit }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="lastInTime" label="最近入库时间" width="180" align="center"></el-table-column>
        <el-table-column label="操作" width="200" align="center">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="handleViewMaterial(scope.row)"
              icon="el-icon-view"
            ></el-button>
            <el-button
              type="text"
              size="small"
              @click="handleEditMaterial(scope.row)"
              icon="el-icon-edit"
            ></el-button>
            <el-button
              type="success"
              size="small"
              @click="handlePurchase(scope.row)"
              icon="el-icon-shopping-cart"
            >
              采购
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="!loading && alertList.length === 0" class="empty-message">
        <el-empty description="没有库存预警的物料"></el-empty>
      </div>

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
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import { getStockAlertList, getMaterialCategory, getWarehouseList, exportAlertList } from '@/api/material'
import { Message } from 'element-ui'
import { formatDateTime } from '@/utils/format.js'

export default {
  components: { PageContainer },
  name: 'materialStockAlert',
  data() {
    return {
      // 搜索表单
      searchForm: {
        alertLevel: '',
        categoryId: '',
        warehouseId: ''
      },
      // 预警列表数据
      alertList: [],
      loading: false,
      total: 0,
      pageNum: 1,
      pageSize: 10,
      // 下拉列表数据
      categoryList: [],
      warehouseList: [],
      // 选中的ID
      selectedIds: []
    }
  },
  created() {
    this.getCategoryList()
    this.getWarehouseList()
    this.getStockAlertList()
  },
  methods: {
    // 获取物料类型列表
    getCategoryList() {
      getMaterialCategory().then(res => {
        if (res.code === 200 && res.data) {
          this.categoryList = res.data
        }
      }).catch(err => {
        console.error('获取物料类型失败:', err)
        Message.error('获取物料类型失败')
      })
    },

    // 获取仓库列表
    getWarehouseList() {
      getWarehouseList().then(res => {
        if (res.code === 200 && res.data) {
          this.warehouseList = res.data
        }
      }).catch(err => {
        console.error('获取仓库列表失败:', err)
        Message.error('获取仓库列表失败')
      })
    },

    // 获取库存预警列表
    getStockAlertList() {
      this.loading = true
      const params = {
        alertLevel: this.searchForm.alertLevel,
        categoryId: this.searchForm.categoryId,
        warehouseId: this.searchForm.warehouseId,
        pageNum: this.pageNum,
        pageSize: this.pageSize
      }

      getStockAlertList(params).then(res => {
        this.loading = false
        if (res.code === 200 && res.data) {
          this.alertList = res.data.records || []
          this.total = res.data.total || 0
        } else {
          this.alertList = []
          this.total = 0
        }
      }).catch(err => {
        this.loading = false
        this.alertList = []
        this.total = 0
        console.error('获取库存预警列表失败:', err)
        Message.error('获取库存预警列表失败')
      })
    },

    // 表格行样式
    tableRowClassName({ row }) {
      return row.alertLevel === 'critical' ? 'critical-row' : 'normal-row'
    },

    // 选择框变化
    handleSelectionChange(selection) {
      this.selectedIds = selection.map(item => item.id)
    },

    // 搜索
    handleSearch() {
      this.pageNum = 1
      this.getStockAlertList()
    },

    // 重置
    handleReset() {
      this.$refs.searchForm.resetFields()
      this.pageNum = 1
      this.getStockAlertList()
    },

    // 分页大小变化
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.getStockAlertList()
    },

    // 页码变化
    handleCurrentChange(val) {
      this.pageNum = val
      this.getStockAlertList()
    },

    // 查看物料详情
    handleViewMaterial(row) {
      this.$router.push({
        path: '/materialDetail',
        query: { id: row.id }
      })
    },

    // 编辑物料
    handleEditMaterial(row) {
      this.$router.push({
        path: '/materialEdit',
        query: { id: row.id }
      })
    },

    // 单个采购
    handlePurchase(row) {
      this.$router.push({
        path: '/purchaseApply',
        query: { 
          materialId: row.id,
          quantity: row.shortageQuantity
        }
      })
    },

    // 批量采购
    handleBatchPurchase() {
      this.$router.push({
        path: '/purchaseApply',
        query: { 
          materialIds: this.selectedIds.join(',')
        }
      })
    },

    // 导出预警列表
    handleBatchExport() {
      const params = {
        alertLevel: this.searchForm.alertLevel,
        categoryId: this.searchForm.categoryId,
        warehouseId: this.searchForm.warehouseId
      }
      
      exportAlertList(params).then(res => {
        // 处理文件下载
        const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `库存预警列表_${formatDateTime(new Date(), 'yyyyMMddHHmmss')}.xlsx`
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

.alert-level {
  display: flex;
  align-items: center;
  justify-content: center;
}

.alert-icon {
  margin-right: 5px;
  font-size: 16px;
}

.critical-text {
  color: #f56c6c;
  font-weight: bold;
}

.normal-text {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}

.text-warning {
  color: #e6a23c;
}

.shortage-text {
  color: #f56c6c;
  font-weight: bold;
}

::v-deep .critical-row {
  background-color: #fff1f0 !important;
}

::v-deep .normal-row {
  background-color: #fff8e6 !important;
}

.empty-message {
  padding: 40px 0;
  text-align: center;
}
</style>
