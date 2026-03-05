<template>
  <div class="material-detail-container">
    <!-- 页面标题和操作按钮 -->
    <el-row :gutter="20" class="page-header">
      <el-col :span="18">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/material/materialList' }">物料列表</el-breadcrumb-item>
          <el-breadcrumb-item>{{ materialInfo.materialCode }}</el-breadcrumb-item>
        </el-breadcrumb>
        <h1 class="page-title">{{ materialInfo.materialName }}</h1>
      </el-col>
      <el-col :span="6" class="text-right">
        <el-button type="primary" icon="el-icon-edit" @click="handleEdit" class="operation-btn">
          编辑
        </el-button>
        <el-button type="danger" icon="el-icon-delete" @click="handleDelete" class="operation-btn">
          删除
        </el-button>
      </el-col>
    </el-row>

    <!-- 物料状态标签 -->
    <el-row class="status-bar">
      <el-tag :type="materialInfo.status === 'active' ? 'success' : 'info'" size="medium" class="status-tag">
        {{ materialInfo.status === 'active' ? '在用' : '停用' }}
      </el-tag>
      <el-tag :type="materialInfo.isCritical ? 'warning' : 'info'" size="medium" class="status-tag">
        {{ materialInfo.isCritical ? '关键物料' : '普通物料' }}
      </el-tag>
      <el-tag :type="getStockStatusType()" size="medium" class="status-tag">
        {{ getStockStatusText() }}
      </el-tag>
    </el-row>

    <!-- 物料基本信息卡片 -->
    <el-card class="material-base-info card-shadow">
      <div slot="header">
        <span class="card-title">基本信息</span>
      </div>
      <el-row :gutter="30">
        <el-col :span="6">
          <div class="material-image-container">
            <el-image :src="materialInfo.imageUrl" alt="物料图片" fit="contain" class="material-image">
              <div slot="error" class="image-placeholder">
                <i class="el-icon-picture-outline"></i>
              </div>
            </el-image>
          </div>
        </el-col>
        <el-col :span="18">
          <el-row :gutter="20">
            <el-col :span="8" class="info-item">
              <span class="info-label">物料编码：</span>
              <span class="info-value">{{ materialInfo.materialCode }}</span>
            </el-col>
            <el-col :span="8" class="info-item">
              <span class="info-label">物料名称：</span>
              <span class="info-value">{{ materialInfo.materialName }}</span>
            </el-col>
            <el-col :span="8" class="info-item">
              <span class="info-label">物料类型：</span>
              <span class="info-value">{{ materialInfo.categoryName }}</span>
            </el-col>
            <el-col :span="8" class="info-item">
              <span class="info-label">规格型号：</span>
              <span class="info-value">{{ materialInfo.specification }}</span>
            </el-col>
            <el-col :span="8" class="info-item">
              <span class="info-label">单位：</span>
              <span class="info-value">{{ materialInfo.unit }}</span>
            </el-col>
            <el-col :span="8" class="info-item">
              <span class="info-label">品牌：</span>
              <span class="info-value">{{ materialInfo.brand || '-' }}</span>
            </el-col>
            <el-col :span="8" class="info-item">
              <span class="info-label">供应商：</span>
              <span class="info-value">{{ materialInfo.supplierName || '-' }}</span>
            </el-col>
            <el-col :span="8" class="info-item">
              <span class="info-label">采购单价：</span>
              <span class="info-value">¥ {{ materialInfo.purchasePrice.toFixed(2) }}</span>
            </el-col>
            <el-col :span="8" class="info-item">
              <span class="info-label">库存数量：</span>
              <span class="info-value">{{ materialInfo.stockQuantity }} {{ materialInfo.unit }}</span>
            </el-col>
            <el-col :span="24" class="info-item">
              <span class="info-label">物料描述：</span>
              <span class="info-value description-value">{{ materialInfo.description || '-' }}</span>
            </el-col>
          </el-row>
        </el-col>
      </el-row>
    </el-card>

    <!-- 规格参数和库存信息 -->
    <el-row :gutter="20" class="detail-cards">
      <!-- 规格参数 -->
      <el-col :span="12">
        <el-card class="specification-card card-shadow">
          <div slot="header">
            <span class="card-title">规格参数</span>
          </div>
          <el-table :data="materialInfo.specParams" border size="small" class="spec-table">
            <el-table-column prop="paramName" label="参数名称" width="140" align="center"></el-table-column>
            <el-table-column prop="paramValue" label="参数值" align="center"></el-table-column>
            <el-table-column prop="paramUnit" label="单位" width="80" align="center"></el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- 库存信息 -->
      <el-col :span="12">
        <el-card class="stock-card card-shadow">
          <div slot="header">
            <span class="card-title">库存信息</span>
          </div>
          <el-table :data="materialInfo.stockDetails" border size="small" class="stock-table">
            <el-table-column prop="warehouseName" label="仓库" width="140" align="center"></el-table-column>
            <el-table-column prop="location" label="库位" width="100" align="center"></el-table-column>
            <el-table-column prop="quantity" label="数量" width="100" align="center"
              :formatter="formatStockQuantity"></el-table-column>
            <el-table-column prop="lastUpdateTime" label="最后更新时间" align="center"></el-table-column>
          </el-table>

          <!-- 库存预警 -->
          <div class="stock-alert" v-if="materialInfo.stockAlert">
            <el-alert title="库存预警" :description="`最低库存: ${materialInfo.minStock} ${materialInfo.unit}，当前库存低于预警值`"
              type="warning" show-icon :closable="false"></el-alert>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 历史记录 -->
    <el-card class="history-card card-shadow">
      <div slot="header">
        <span class="card-title">变动记录</span>
      </div>
      <el-table :data="materialInfo.changeHistory" border size="small" class="history-table">
        <el-table-column prop="operateTime" label="操作时间" width="180" align="center"></el-table-column>
        <el-table-column prop="operator" label="操作人" width="120" align="center"></el-table-column>
        <el-table-column prop="operation" label="操作类型" width="120" align="center"></el-table-column>
        <el-table-column prop="content" label="操作内容" align="center"></el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="currentPage"
          :page-sizes="[10, 20, 50]" :page-size="pageSize" layout="total, sizes, prev, pager, next, jumper"
          :total="materialInfo.changeHistory.length"></el-pagination>
      </div>
    </el-card>

    <!-- 确认删除对话框 -->
    <el-dialog title="确认删除" :visible.sync="deleteDialogVisible" width="30%" :before-close="handleCloseDeleteDialog">
      <p>您确定要删除该物料吗？此操作不可撤销。</p>
      <span slot="footer" class="dialog-footer">
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmDelete">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'materialDetail',
  data() {
    return {
      // 当前页码
      currentPage: 1,
      // 每页显示数量
      pageSize: 10,
      // 删除对话框显示状态
      deleteDialogVisible: false,
      // 物料详情数据
      materialInfo: {
        materialCode: 'MAT-20230512-001',
        materialName: '高精度传感器模块',
        categoryName: '电子元器件',
        specification: 'HT-SR04',
        unit: '个',
        brand: '华天科技',
        supplierName: '深圳电子元件有限公司',
        purchasePrice: 45.50,
        stockQuantity: 18,
        minStock: 20,
        status: 'active',
        isCritical: true,
        imageUrl: 'https://picsum.photos/id/96/400/300',
        description: '该传感器模块采用超声波测距原理，可实现2cm-4m的非接触测距功能，精度可达3mm。适用于机器人避障、物体测距、液位检测等场景。工作电压3.3V-5V，输出TTL电平。',
        specParams: [
          { paramName: '工作电压', paramValue: '3.3-5', paramUnit: 'V' },
          { paramName: '检测距离', paramValue: '2-400', paramUnit: 'cm' },
          { paramName: '精度', paramValue: '±3', paramUnit: 'mm' },
          { paramName: '工作温度', paramValue: '-10-60', paramUnit: '℃' },
          { paramName: '尺寸', paramValue: '45×20×15', paramUnit: 'mm' },
          { paramName: '接口类型', paramValue: 'TTL', paramUnit: '' }
        ],
        stockDetails: [
          { warehouseName: '一号仓库', location: 'A-12-03', quantity: 10, lastUpdateTime: '2023-05-10 14:30:25' },
          { warehouseName: '二号仓库', location: 'B-05-12', quantity: 8, lastUpdateTime: '2023-05-08 09:15:42' }
        ],
        stockAlert: true,
        changeHistory: [
          { operateTime: '2023-05-10 14:30:25', operator: '张三', operation: '入库', content: '入库5个，库位A-12-03' },
          { operateTime: '2023-05-08 09:15:42', operator: '李四', operation: '出库', content: '出库2个，库位B-05-12' },
          { operateTime: '2023-05-05 16:42:18', operator: '王五', operation: '更新', content: '更新采购单价为45.50元' },
          { operateTime: '2023-05-01 10:20:33', operator: '赵六', operation: '创建', content: '创建新物料' },
          { operateTime: '2023-04-28 11:15:47', operator: '张三', operation: '入库', content: '入库15个，库位A-12-03' },
          { operateTime: '2023-04-25 15:30:12', operator: '李四', operation: '入库', content: '入库10个，库位B-05-12' }
        ]
      }
    }
  },
  methods: {
    // 格式化库存数量显示
    formatStockQuantity(row) {
      return `${row.quantity} ${this.materialInfo.unit}`;
    },
    // 获取库存状态文本
    getStockStatusText() {
      if (this.materialInfo.stockAlert) {
        return '库存不足';
      } else if (this.materialInfo.stockQuantity === 0) {
        return '无库存';
      } else {
        return '库存正常';
      }
    },
    // 获取库存状态标签类型
    getStockStatusType() {
      if (this.materialInfo.stockAlert) {
        return 'warning';
      } else if (this.materialInfo.stockQuantity === 0) {
        return 'danger';
      } else {
        return 'success';
      }
    },
    // 处理编辑操作
    handleEdit() {
      this.$router.push({
        path: '/material/materialEdit',
        query: { id: this.materialInfo.materialCode }
      });
    },
    // 处理删除操作
    handleDelete() {
      this.deleteDialogVisible = true;
    },
    // 确认删除
    confirmDelete() {
      // 这里是删除操作的逻辑
      this.$message.success('物料删除成功');
      this.deleteDialogVisible = false;
      // 跳回物料列表页
      this.$router.push('/material/materialList');
    },
    // 关闭删除对话框
    handleCloseDeleteDialog(done) {
      this.$confirm('确定要取消删除吗？')
        .then(_ => {
          done();
        })
        .catch(_ => { });
    },
    // 处理分页大小变化
    handleSizeChange(val) {
      this.pageSize = val;
      this.currentPage = 1;
    },
    // 处理页码变化
    handleCurrentChange(val) {
      this.currentPage = val;
    }
  },
  created() {
    // 在实际应用中，这里会通过API获取物料详情数据
    // 例如:
    // const materialId = this.$route.params.id;
    // this.$api.getMaterialDetail(materialId).then(res => {
    //   this.materialInfo = res.data;
    // });
  }
};
</script>

<style scoped>
.material-detail-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 15px;
  align-items: center;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-top: 10px;
}

.operation-btn {
  margin-left: 10px;
}

.status-bar {
  margin-bottom: 20px;
  padding: 10px 0;
}

.status-tag {
  margin-right: 15px;
}

.card-shadow {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
  margin-bottom: 20px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.material-image-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.material-image {
  max-width: 100%;
  max-height: 100%;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
  color: #909399;
  font-size: 24px;
}

.info-item {
  margin-bottom: 15px;
  line-height: 1.8;
}

.info-label {
  color: #606266;
  display: inline-block;
  width: 90px;
  font-weight: 500;
}

.info-value {
  color: #303133;
}

.description-value {
  display: block;
  margin-top: 5px;
  line-height: 1.6;
}

.detail-cards {
  margin-bottom: 20px;
}

.spec-table,
.stock-table,
.history-table {
  width: 100%;
}

.stock-alert {
  margin-top: 15px;
}

.pagination-container {
  margin-top: 15px;
  text-align: right;
}

/* 响应式调整 */
@media (max-width: 992px) {
  .detail-cards .el-col {
    flex: 0 0 100%;
    max-width: 100%;
  }

  .page-header .el-col {
    flex: 0 0 100%;
    max-width: 100%;
    margin-bottom: 15px;
  }

  .page-header .el-col:last-child {
    text-align: left;
  }
}
</style>
