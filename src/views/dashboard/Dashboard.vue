<template>
  <PageContainer title="仪表盘">
    <!-- 统计卡片 -->
    <div class="stats-card-group">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.userCount }}</div>
          <div class="stat-desc">总用户数</div>
        </div>
        <div class="stat-icon el-icon-user"></div>
      </el-card>

      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.fileCount }}</div>
          <div class="stat-desc">文件总数</div>
        </div>
        <div class="stat-icon el-icon-document"></div>
      </el-card>

      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.reportCount }}</div>
          <div class="stat-desc">报表总数</div>
        </div>
        <div class="stat-icon el-icon-pie-chart"></div>
      </el-card>

      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.onlineUserCount }}</div>
          <div class="stat-desc">在线用户</div>
        </div>
        <div class="stat-icon el-icon-user-online"></div>
      </el-card>
    </div>

    <!-- 新增图表区域 -->
    <div class="charts-container">
      <div class="charts-row">
        <!-- 饼图1：文件类型分布 -->
        <el-card class="chart-card">
          <div slot="header">
            <span>文件类型分布</span>
          </div>
          <div class="chart-container">
            <div ref="fileTypeChart" class="chart"></div>
          </div>
        </el-card>

        <!-- 饼图2：用户部门分布 -->
        <el-card class="chart-card">
          <div slot="header">
            <span>用户部门分布</span>
          </div>
          <div class="chart-container">
            <div ref="departmentChart" class="chart"></div>
          </div>
        </el-card>
      </div>

      <!-- 折线图：近期数据趋势 -->
      <el-card class="line-chart-card">
        <div slot="header">
          <span>近30天数据趋势</span>
        </div>
        <div class="chart-container">
          <div ref="trendChart" class="chart"></div>
        </div>
      </el-card>
    </div>

    <!-- 最近上传文件表格 -->
    <el-card class="recent-files-card">
      <div slot="header">
        <span>最近上传文件</span>
      </div>
      <el-table :data="recentFiles" border>
        <el-table-column prop="originalName" label="文件名" width="200"></el-table-column>
        <el-table-column prop="fileType" label="文件类型"></el-table-column>
        <el-table-column prop="fileSize" label="文件大小" width="100">
          <template slot-scope="scope">{{ formatFileSize(scope.row.fileSize) }}</template>
        </el-table-column>
        <el-table-column prop="uploadTime" label="上传时间"></el-table-column>
        <el-table-column prop="uploadUser" label="上传人"></el-table-column>
      </el-table>
    </el-card>
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import { getDashboardData } from '@/api/dashboard'
import { formatDateTime } from '@/utils/format.js'
import * as echarts from 'echarts/dist/echarts.min'

export default {
  components: { PageContainer },
  data() {
    return {
      stats: {
        userCount: 0,
        fileCount: 0,
        reportCount: 0,
        onlineUserCount: 0
      },
      recentFiles: [],
      isLoading: true,
      // 新增：图表相关数据
      chartData: {
        fileTypes: [],
        departments: [],
        trend: {
          dates: [],
          newUsers: [],
          newFiles: []
        }
      },
      charts: {} // 存储图表实例
    }
  },
  created() {
    this.loadDashboardData()
  },
  // 挂载后初始化图表
  mounted() {
    // 监听窗口大小变化，重绘图表
    window.addEventListener('resize', this.handleResize)
  },
  // 组件销毁前清理图表
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    Object.values(this.charts).forEach(chart => chart.dispose())
  },
  methods: {
    // 加载看板数据
    loadDashboardData() {
      getDashboardData().then(res => {
        const responseData = (res && res.data) || {};
        this.stats = responseData || this.stats;
        this.recentFiles = (responseData.recentFiles || []).map(file => ({
          ...file,
          uploadTime: formatDateTime(file.uploadTime)
        }));

        // 处理图表数据
        this.chartData = {
          fileTypes: responseData.fileTypes || [
            { name: '文档', value: 35 },
            { name: '图片', value: 25 },
            { name: '视频', value: 15 },
            { name: '音频', value: 10 },
            { name: '其他', value: 15 }
          ],
          departments: responseData.departments || [
            { name: '技术部', value: 40 },
            { name: '市场部', value: 25 },
            { name: '财务部', value: 10 },
            { name: '人事部', value: 15 },
            { name: '销售部', value: 30 }
          ],
          trend: responseData.trend || this.generateMockTrendData()
        };

        // 初始化图表
        this.initCharts()
      }).catch(err => {
        this.$message.error('加载数据失败：' + err.message);
        this.stats = {
          userCount: 0,
          fileCount: 0,
          reportCount: 0,
          onlineUserCount: 0
        };
        this.recentFiles = [];
        // 错误时使用模拟数据
        this.chartData = {
          fileTypes: [
            { name: '文档', value: 35 },
            { name: '图片', value: 25 },
            { name: '视频', value: 15 },
            { name: '音频', value: 10 },
            { name: '其他', value: 15 }
          ],
          departments: [
            { name: '技术部', value: 40 },
            { name: '市场部', value: 25 },
            { name: '财务部', value: 10 },
            { name: '人事部', value: 15 },
            { name: '销售部', value: 30 }
          ],
          trend: this.generateMockTrendData()
        };
        this.initCharts()
      }).finally(() => {
        this.isLoading = false;
      })
    },

    // 生成模拟趋势数据
    generateMockTrendData() {
      const dates = [];
      const newUsers = [];
      const newFiles = [];
      const today = new Date();

      for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        dates.push(`${date.getMonth() + 1}/${date.getDate()}`);

        // 生成随机数据
        newUsers.push(Math.floor(Math.random() * 50) + 5);
        newFiles.push(Math.floor(Math.random() * 100) + 20);
      }

      return { dates, newUsers, newFiles };
    },

    // 新增：初始化图表
    initCharts() {
      this.$nextTick(() => {
        // 1. 文件类型饼图：先销毁旧实例，再创建新实例
        if (this.$refs.fileTypeChart) {
          // 销毁旧实例（避免重复创建）
          if (this.charts.fileType) this.charts.fileType.dispose()
          // 创建新实例
          this.charts.fileType = echarts.init(this.$refs.fileTypeChart)
          this.charts.fileType.setOption(this.getFileTypeOption())
        }

        // 2. 饼图
        if (this.$refs.departmentChart) {
          if (this.charts.department) this.charts.department.dispose()
          this.charts.department = echarts.init(this.$refs.departmentChart)
          this.charts.department.setOption(this.getDepartmentOption())
        }

        // 3. 折线图
        if (this.$refs.trendChart) {
          if (this.charts.trend) this.charts.trend.dispose()
          this.charts.trend = echarts.init(this.$refs.trendChart)
          this.charts.trend.setOption(this.getTrendOption())
        }
      })
    },

    // 文件类型饼图配置
    getFileTypeOption() {
      return {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 10,
          data: this.chartData.fileTypes.map(item => item.name)
        },
        series: [
          {
            name: '文件类型',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: this.chartData.fileTypes
          }
        ]
      };
    },

    // 部门分布饼图配置
    getDepartmentOption() {
      return {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 10,
          data: this.chartData.departments.map(item => item.name)
        },
        series: [
          {
            name: '部门',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: this.chartData.departments
          }
        ]
      };
    },

    // 趋势折线图配置
    getTrendOption() {
      return {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['新增用户', '新增文件']
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: this.chartData.trend.dates
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '新增用户',
            type: 'line',
            data: this.chartData.trend.newUsers,
            smooth: true,
            lineStyle: { width: 3 },
            itemStyle: { radius: 4 }
          },
          {
            name: '新增文件',
            type: 'line',
            data: this.chartData.trend.newFiles,
            smooth: true,
            lineStyle: { width: 3 },
            itemStyle: { radius: 4 }
          }
        ]
      };
    },

    // 窗口大小变化时重绘图表
    handleResize() {
      Object.values(this.charts).forEach(chart => chart.resize());
    },

    // 格式化文件大小
    formatFileSize(bytes) {
      if (bytes < 1024) {
        return bytes + ' B'
      } else if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + ' KB'
      } else {
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
      }
    }
  }
}
</script>

<style scoped>
.stats-card-group {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.stat-card {
  flex: 1;
  min-width: 200px;
  position: relative;
  overflow: hidden;
}

.stat-content {
  padding: 15px;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-desc {
  color: #666;
  font-size: 14px;
}

.stat-icon {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 36px;
  color: rgba(24, 144, 255, 0.15);
}

.recent-files-card {
  margin-top: 20px;
}

/* 新增：图表样式 */
.charts-container {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.charts-row {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.chart-card {
  flex: 1;
  min-width: 300px;
}

.line-chart-card {
  min-height: 400px;
}

.chart-container {
  width: 100%;
  height: calc(100% - 44px);
  padding: 10px;
  box-sizing: border-box;
}

.chart {
  width: 100%;
  height: 100%;
  min-height: 250px;
}
</style>
