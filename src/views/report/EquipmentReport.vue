<template>
  <div class="equipment-report-container">
    <!-- 页面标题和操作区 -->
    <div class="page-header">
      <h2>设备报表管理</h2>
      <div class="operation-buttons">
        <el-button type="primary" icon="el-icon-plus" @click="showGenerateDialog">
          生成报表
        </el-button>
        <el-button type="info" icon="el-icon-refresh" @click="refreshList">
          刷新
        </el-button>
      </div>
    </div>

    <!-- 筛选条件区域 -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" size="small">
        <el-form-item label="报表类型">
          <el-select v-model="filterForm.reportType" placeholder="全部" clearable style="width: 160px">
            <el-option label="运行统计" value="operation"></el-option>
            <el-option label="故障分析" value="fault"></el-option>
            <el-option label="维护记录" value="maintenance"></el-option>
            <el-option label="能耗统计" value="energy"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="设备类型">
          <el-select v-model="filterForm.equipmentType" placeholder="全部" clearable style="width: 160px">
            <el-option v-for="type in equipmentTypes" :key="type.id" :label="type.name" :value="type.id"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="生成时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="yyyy-MM-dd"
            value-format="yyyy-MM-dd"
            style="width: 300px"
          ></el-date-picker>
        </el-form-item>
        
        <el-form-item label="生成人">
          <el-input v-model="filterForm.creator" placeholder="请输入" clearable style="width: 160px"></el-input>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="fetchReportList">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 报表列表 -->
    <el-card class="report-list-card" style="margin-top: 15px;">
      <el-table
        :data="reportList"
        border
        v-loading="loading"
        element-loading-text="加载中..."
        fit
        highlight-current-row
      >
        <el-table-column type="index" label="序号" width="60"></el-table-column>
        <el-table-column prop="name" label="报表名称" min-width="180"></el-table-column>
        <el-table-column prop="reportType" label="报表类型" min-width="100">
          <template slot-scope="scope">
            <el-tag 
              :type="getReportTypeTagType(scope.row.reportType)"
            >{{ getReportTypeName(scope.row.reportType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="equipmentType" label="设备类型" min-width="120"></el-table-column>
        <el-table-column prop="creator" label="生成人" min-width="100"></el-table-column>
        <el-table-column prop="createTime" label="生成时间" min-width="160"></el-table-column>
        <el-table-column prop="fileSize" label="文件大小" min-width="100">
          <template slot-scope="scope">
            {{ formatFileSize(scope.row.fileSize) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="180" fixed="right">
          <template slot-scope="scope">
            <el-button 
              type="text" 
              size="small" 
              icon="el-icon-view" 
              @click="viewReport(scope.row)"
            >查看</el-button>
            <el-button 
              type="text" 
              size="small" 
              icon="el-icon-download" 
              @click="downloadReport(scope.row)"
            >下载</el-button>
            <el-button 
              type="text" 
              size="small" 
              icon="el-icon-delete" 
              @click="deleteReport(scope.row)"
              style="color: #f56c6c"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          :current-page="pagination.currentPage"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        ></el-pagination>
      </div>
    </el-card>

    <!-- 生成报表对话框 -->
    <el-dialog
      title="生成设备报表"
      :visible.sync="generateDialogVisible"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="reportForm" :rules="reportRules" ref="reportForm" label-width="120px">
        <el-form-item label="报表名称" prop="name">
          <el-input v-model="reportForm.name" placeholder="请输入报表名称"></el-input>
        </el-form-item>
        
        <el-form-item label="报表类型" prop="reportType">
          <el-select v-model="reportForm.reportType" placeholder="请选择报表类型">
            <el-option label="运行统计" value="operation"></el-option>
            <el-option label="故障分析" value="fault"></el-option>
            <el-option label="维护记录" value="maintenance"></el-option>
            <el-option label="能耗统计" value="energy"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="设备类型" prop="equipmentTypeId">
          <el-select v-model="reportForm.equipmentTypeId" placeholder="全部设备">
            <el-option label="全部设备" value=""></el-option>
            <el-option v-for="type in equipmentTypes" :key="type.id" :label="type.name" :value="type.id"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="统计周期" prop="dateRange">
          <el-date-picker
            v-model="reportForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="yyyy-MM-dd"
            value-format="yyyy-MM-dd"
          ></el-date-picker>
        </el-form-item>
        
        <el-form-item label="文件格式">
          <el-radio-group v-model="reportForm.fileFormat" size="small">
            <el-radio label="excel">Excel</el-radio>
            <el-radio label="pdf">PDF</el-radio>
            <el-radio label="word">Word</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <div slot="footer">
        <el-button @click="generateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitGenerateReport">生成</el-button>
      </div>
    </el-dialog>

    <!-- 查看报表对话框 -->
    <el-dialog
      title="查看报表"
      :visible.sync="viewDialogVisible"
      width="80%"
      :close-on-click-modal="false"
      :fullscreen="isFullscreen"
    >
      <div v-if="currentReport" class="report-view">
        <div class="report-header">
          <h3>{{ currentReport.name }}</h3>
          <div class="report-meta">
            <span class="meta-item"><strong>报表类型：</strong>{{ getReportTypeName(currentReport.reportType) }}</span>
            <span class="meta-item"><strong>设备类型：</strong>{{ currentReport.equipmentType }}</span>
            <span class="meta-item"><strong>统计周期：</strong>{{ currentReport.dateRange }}</span>
            <span class="meta-item"><strong>生成人：</strong>{{ currentReport.creator }}</span>
            <span class="meta-item"><strong>生成时间：</strong>{{ currentReport.createTime }}</span>
          </div>
        </div>
        
        <div class="report-summary">
          <el-card>
            <div slot="header">统计摘要</div>
            <div v-html="currentReport.summary"></div>
          </el-card>
        </div>
        
        <div class="report-content">
          <el-card style="margin-top: 15px;">
            <div slot="header">
              数据预览
              <el-button 
                type="text" 
                size="small" 
                @click="isFullscreen = !isFullscreen"
                style="float: right;"
              >
                {{ isFullscreen ? '退出全屏' : '全屏查看' }}
              </el-button>
            </div>
            <el-table
              :data="currentReport.previewData"
              border
              size="mini"
              fit
            >
              <el-table-column 
                v-for="col in currentReport.columns" 
                :key="col.prop" 
                :prop="col.prop" 
                :label="col.label"
                :width="col.width || 'auto'"
              ></el-table-column>
            </el-table>
          </el-card>
        </div>
      </div>
      
      <div slot="footer">
        <el-button @click="viewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="downloadReport(currentReport)">
          <i class="el-icon-download"></i> 下载报表
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'EquipmentReport',
  data() {
    return {
      // 筛选表单
      filterForm: {
        reportType: '',
        equipmentType: '',
        dateRange: [],
        creator: ''
      },
      
      // 报表列表数据
      reportList: [],
      loading: false,
      pagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      },
      
      // 设备类型列表
      equipmentTypes: [
        { id: 1, name: '数控机床' },
        { id: 2, name: '机器人' },
        { id: 3, name: '注塑机' },
        { id: 4, name: '冲压机' },
        { id: 5, name: '包装机' }
      ],
      
      // 生成报表对话框
      generateDialogVisible: false,
      reportForm: {
        name: '',
        reportType: '',
        equipmentTypeId: '',
        dateRange: [],
        fileFormat: 'excel'
      },
      reportRules: {
        name: [
          { required: true, message: '请输入报表名称', trigger: 'blur' },
          { max: 50, message: '报表名称不能超过50个字符', trigger: 'blur' }
        ],
        reportType: [
          { required: true, message: '请选择报表类型', trigger: 'change' }
        ],
        dateRange: [
          { required: true, message: '请选择统计周期', trigger: 'change' }
        ]
      },
      
      // 查看报表对话框
      viewDialogVisible: false,
      currentReport: null,
      isFullscreen: false
    }
  },
  created() {
    this.fetchReportList();
  },
  methods: {
    // 获取报表列表
    fetchReportList() {
      this.loading = true;
      
      // 模拟API请求
      setTimeout(() => {
        // 构造查询参数
        const params = {
          reportType: this.filterForm.reportType,
          equipmentType: this.filterForm.equipmentType,
          startDate: this.filterForm.dateRange[0] || '',
          endDate: this.filterForm.dateRange[1] || '',
          creator: this.filterForm.creator,
          page: this.pagination.currentPage,
          size: this.pagination.pageSize
        };
        
        console.log('查询参数:', params);
        
        // 模拟返回数据
        this.reportList = [
          {
            id: 1,
            name: '2024年5月数控机床运行统计',
            reportType: 'operation',
            equipmentType: '数控机床',
            creator: '张三',
            createTime: '2024-05-31 15:30:22',
            fileSize: 204800,
            filePath: '/reports/equipment/202405/operation_1.xlsx',
            fileFormat: 'excel'
          },
          {
            id: 2,
            name: '2024年第二季度机器人故障分析',
            reportType: 'fault',
            equipmentType: '机器人',
            creator: '李四',
            createTime: '2024-06-30 10:15:47',
            fileSize: 153600,
            filePath: '/reports/equipment/202406/fault_2.pdf',
            fileFormat: 'pdf'
          },
          {
            id: 3,
            name: '2024年5月设备维护记录汇总',
            reportType: 'maintenance',
            equipmentType: '全部设备',
            creator: '王五',
            createTime: '2024-06-01 09:45:12',
            fileSize: 307200,
            filePath: '/reports/equipment/202406/maintenance_3.xlsx',
            fileFormat: 'excel'
          },
          {
            id: 4,
            name: '2024年1-5月注塑机能耗统计',
            reportType: 'energy',
            equipmentType: '注塑机',
            creator: '赵六',
            createTime: '2024-05-31 16:20:33',
            fileSize: 184320,
            filePath: '/reports/equipment/202405/energy_4.xlsx',
            fileFormat: 'excel'
          }
        ];
        
        this.pagination.total = 4;
        this.loading = false;
      }, 800);
    },
    
    // 刷新列表
    refreshList() {
      this.pagination.currentPage = 1;
      this.fetchReportList();
      this.$message.success('已刷新报表列表');
    },
    
    // 重置筛选条件
    resetFilter() {
      this.filterForm = {
        reportType: '',
        equipmentType: '',
        dateRange: [],
        creator: ''
      };
      this.pagination.currentPage = 1;
    },
    
    // 分页大小改变
    handleSizeChange(size) {
      this.pagination.pageSize = size;
      this.pagination.currentPage = 1;
      this.fetchReportList();
    },
    
    // 当前页改变
    handleCurrentChange(page) {
      this.pagination.currentPage = page;
      this.fetchReportList();
    },
    
    // 显示生成报表对话框
    showGenerateDialog() {
      // 初始化表单，设置默认名称
      const today = new Date();
      const defaultName = `${today.getFullYear()}年${today.getMonth() + 1}月设备报表`;
      
      this.reportForm = {
        name: defaultName,
        reportType: '',
        equipmentTypeId: '',
        dateRange: [],
        fileFormat: 'excel'
      };
      
      this.generateDialogVisible = true;
    },
    
    // 提交生成报表
    submitGenerateReport() {
      this.$refs.reportForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          
          // 模拟API请求
          setTimeout(() => {
            console.log('生成报表参数:', this.reportForm);
            
            // 模拟生成成功
            this.generateDialogVisible = false;
            this.loading = false;
            this.$message.success('报表生成成功！');
            this.fetchReportList();
          }, 1500);
        }
      });
    },
    
    // 查看报表
    viewReport(report) {
      this.loading = true;
      
      // 模拟API请求
      setTimeout(() => {
        // 模拟报表详情数据
        this.currentReport = {
          ...report,
          dateRange: '2024-05-01 至 2024-05-31',
          summary: `
            <p>本报表统计了2024年5月数控机床的运行情况，共计15台设备。</p>
            <p>本月设备平均运行率为92.3%，较上月提升1.2个百分点。</p>
            <p>设备总运行时长为8640小时，其中3号机床运行时间最长，达到620小时。</p>
            <p>本月共发生2次轻微故障，均在2小时内修复，未对生产造成重大影响。</p>
          `,
          columns: [
            { prop: 'equipmentName', label: '设备名称', width: 150 },
            { prop: 'runHours', label: '运行时长(小时)', width: 140 },
            { prop: 'utilizationRate', label: '设备利用率', width: 120 },
            { prop: 'faultCount', label: '故障次数', width: 100 },
            { prop: 'maintenanceCount', label: '维护次数', width: 100 },
            { prop: 'status', label: '当前状态', width: 100 }
          ],
          previewData: [
            {
              equipmentName: 'CNC-001',
              runHours: 580,
              utilizationRate: '96.7%',
              faultCount: 0,
              maintenanceCount: 2,
              status: '运行中'
            },
            {
              equipmentName: 'CNC-002',
              runHours: 560,
              utilizationRate: '93.3%',
              faultCount: 1,
              maintenanceCount: 2,
              status: '运行中'
            },
            {
              equipmentName: 'CNC-003',
              runHours: 620,
              utilizationRate: '98.5%',
              faultCount: 0,
              maintenanceCount: 2,
              status: '运行中'
            },
            {
              equipmentName: 'CNC-004',
              runHours: 520,
              utilizationRate: '86.7%',
              faultCount: 1,
              maintenanceCount: 2,
              status: '维护中'
            }
          ]
        };
        
        this.viewDialogVisible = true;
        this.loading = false;
      }, 800);
    },
    
    // 下载报表
    downloadReport(report) {
      this.loading = true;
      
      // 模拟下载请求
      setTimeout(() => {
        console.log('下载报表:', report.filePath);
        this.loading = false;
        this.$message.success('报表下载成功！');
      }, 800);
    },
    
    // 删除报表
    deleteReport(report) {
      this.$confirm(`确定要删除报表"${report.name}"吗？`, '确认删除', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.loading = true;
        
        // 模拟删除请求
        setTimeout(() => {
          console.log('删除报表ID:', report.id);
          this.reportList = this.reportList.filter(item => item.id !== report.id);
          this.pagination.total--;
          this.loading = false;
          this.$message.success('报表删除成功！');
        }, 800);
      }).catch(() => {
        // 取消删除
      });
    },
    
    // 格式化文件大小
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
    },
    
    // 获取报表类型名称
    getReportTypeName(type) {
      const typeMap = {
        'operation': '运行统计',
        'fault': '故障分析',
        'maintenance': '维护记录',
        'energy': '能耗统计'
      };
      return typeMap[type] || type;
    },
    
    // 获取报表类型标签样式
    getReportTypeTagType(type) {
      const typeMap = {
        'operation': 'success',
        'fault': 'danger',
        'maintenance': 'warning',
        'energy': 'info'
      };
      return typeMap[type] || 'default';
    }
  }
}
</script>

<style scoped>
.equipment-report-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 18px;
  color: #1f2329;
}

.operation-buttons {
  display: flex;
  gap: 10px;
}

.filter-card {
  background-color: #fff;
}

.report-list-card {
  background-color: #fff;
}

.pagination-container {
  margin-top: 15px;
  text-align: right;
}

.report-view {
  padding: 10px 0;
}

.report-header h3 {
  text-align: center;
  margin-bottom: 20px;
  font-size: 18px;
}

.report-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 15px 25px;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e8e8e8;
}

.meta-item {
  color: #595959;
}

.report-summary {
  margin-bottom: 10px;
}

.preview-title {
  margin-bottom: 10px;
  font-weight: bold;
}

.preview-table-container {
  max-height: 400px;
  overflow-y: auto;
}
</style>
