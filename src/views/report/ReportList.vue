<template>
  <PageContainer title="数据报表管理">
    <template #actions>
      <el-button type="primary" @click="handleGenerateReport">
        <i class="el-icon-refresh"></i> 生成新报表
      </el-button>
      <el-button type="warning" @click="refreshReportList">
        <i class="el-icon-sync"></i> 刷新列表
      </el-button>
    </template>

    <!-- 报表筛选 -->
    <el-form :inline="true" :model="searchForm" class="search-form">
      <el-form-item label="报表类型">
        <el-select v-model="searchForm.type" placeholder="请选择报表类型" clearable style="width: 180px">
          <el-option label="用户统计报表" value="user"></el-option>
          <el-option label="文件统计报表" value="file"></el-option>
          <el-option label="系统操作报表" value="system"></el-option>
        </el-select>
      </el-form-item>
      <!-- 生成人筛选框 -->
      <el-form-item label="生成人">
        <el-select v-model="searchForm.generateBy" placeholder="请选择生成人" clearable style="width: 180px" filterable>
          <el-option v-for="user in validUserList" :key="user.id" :label="user.realName" :value="user.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="生成时间">
        <el-date-picker v-model="searchForm.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期"
          end-placeholder="结束日期" format="yyyy-MM-dd" value-format="yyyy-MM-dd"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="getReportList">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 报表列表 -->
    <el-table :data="reportList" border v-loading="loading" element-loading-text="加载中..." fit
      :cell-style="{ 'white-space': 'nowrap' }">
      <el-table-column type="index" label="序号" width="60"></el-table-column>
      <el-table-column prop="reportName" label="报表名称"></el-table-column>
      <el-table-column prop="reportType" label="报表类型">
        <template slot-scope="scope">
          <el-tag :type="scope.row.reportType === 'user' ? 'primary' :
            scope.row.reportType === 'file' ? 'success' : 'info'">
            {{ scope.row.reportType === 'user' ? '用户统计' :
              scope.row.reportType === 'file' ? '文件统计' : '系统操作' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="文件类型">
        <template slot-scope="scope">
          <el-tag type="default">
            {{ getFileTypeFromPath(scope.row.reportFilePath) || '未知' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="generateTime" label="生成时间"></el-table-column>
      <el-table-column prop="generateBy" label="生成人"></el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button type="text" size="small" @click="handleDownload(scope.row)">
            <i class="el-icon-download"></i> 下载
          </el-button>
          <el-button type="text" size="small" @click="handleView(scope.row)">
            <i class="el-icon-view"></i> 查看
          </el-button>
          <el-button type="text" size="small" @click="handleDelete(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination :current-page="pageNum" :page-size="pageSize" :total="total" :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next, jumper" @size-change="handleSizeChange"
      @current-change="handleCurrentChange" style="margin-top: 15px; text-align: right"></el-pagination>

    <el-dialog title="选择报表类型" :visible.sync="typeDialogVisible" width="400px" :close-on-click-modal="false"
      :close-on-press-escape="false">
      <div style="margin-bottom: 10px;">请选择需要生成的报表类型：</div>
      <el-select v-model="tempReportType" placeholder="请选择报表类型" style="width: 100%" @change="validateType">
        <el-option label="用户统计报表" value="user"></el-option>
        <el-option label="文件统计报表" value="file"></el-option>
        <el-option label="系统操作报表" value="system"></el-option>
      </el-select>
      <div slot="footer">
        <el-button @click="typeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitGenerate" :disabled="!tempReportType">
          确认生成
        </el-button>
      </div>
    </el-dialog>


    <el-dialog title="查看报表" :visible.sync="viewDialogVisible" width="80%" :close-on-click-modal="false">
      <div v-if="currentReport" class="report-view-container">
        <h3>{{ currentReport.reportName }}</h3>
        <p><strong>报表类型：</strong>{{ currentReport.reportType === 'user' ? '用户统计' :
          currentReport.reportType === 'file' ? '文件统计' : '系统操作' }}</p>
        <p><strong>文件类型：</strong>{{ currentReport.fileType || '未知' }}</p>
        <p><strong>生成时间：</strong>{{ currentReport.generateTime }}</p>
        <p><strong>生成人：</strong>{{ currentReport.generateBy }}</p>
        <div class="report-preview">
          <p>报表预览：</p>
          <el-alert title="提示" message="此处为报表预览区域，实际项目中可根据文件类型展示相应内容" type="info" show-icon />
        </div>
      </div>
      <div slot="footer">
        <el-button @click="viewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="exportReport(currentReport)">
          <i class="el-icon-download"></i> 下载报表
        </el-button>
      </div>
    </el-dialog>
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import { getReportList, generateReport, exportReport, deleteReport, viewReport } from '@/api/report'
import { Message, MessageBox } from 'element-ui'
import { formatDateTime } from '@/utils/format.js'
import { getUserList } from '@/api/user.js'

export default {
  components: { PageContainer },
  data() {
    return {
      // 弹窗控制变量
      typeDialogVisible: false,  // 类型选择对话框是否显示
      viewDialogVisible: false,  // 查看报表对话框是否显示
      currentReport: null,       // 当前查看的报表
      tempReportName: '',        // 临时存储报表名称
      tempReportType: '',        // 临时存储报表类型

      // 原有变量
      searchForm: {
        type: '',
        generateBy: '',
        dateRange: []
      },
      userList: [],
      reportList: [],
      loading: false,
      pageNum: 1,
      pageSize: 10,
      total: 0
    }
  },
  created() {
    this.getReportList(),
      this.loadUserList()
  },
  computed: {
    validUserList() {
      // 过滤有效用户并确保有必要的属性
      return (this.userList || []).filter(user => {
        return user && user.id !== undefined && user.id !== null && user.realName;
      });
    }
  },
  methods: {
    // 加载系统用户列表，用于生成人筛选
    loadUserList() {
      console.log('开始加载用户列表...');
      const userDTO = {
        pageNum: 1,
        pageSize: 100
      };
      console.log('请求参数:', userDTO);

      getUserList(userDTO).then(res => {
        console.log('用户列表接口返回数据:', res);

        // 根据实际数据结构处理
        if (res.code === 200 && res.data && Array.isArray(res.data.records)) {
          console.log('成功加载用户列表，共', res.data.records.length, '条数据');
          this.userList = res.data.records;
        } else {
          this.userList = [];
          console.warn('用户列表数据格式不符合预期');
        }
      }).catch(err => {
        console.error('加载用户列表失败:', err);
        this.$message.error('加载用户列表失败，请稍后重试');
        this.userList = [];
      });
    },

    // 重置搜索条件时需要清空生成人筛选
    resetSearch() {
      this.searchForm = {
        type: '',
        generateBy: '', // 重置生成人筛选
        dateRange: []
      }
      this.pageNum = 1
      this.getReportList()
    },
    // 从文件路径中提取文件类型（后缀）
    getFileTypeFromPath(filePath) {
      if (!filePath) return null;
      // 处理不同操作系统的路径分隔符
      const fileName = filePath.split(/[\\/]/).pop();  // 提取文件名
      const lastDotIndex = fileName.lastIndexOf('.');
      if (lastDotIndex > 0 && lastDotIndex < fileName.length - 1) {
        return fileName.substring(lastDotIndex + 1).toLowerCase();  // 提取后缀并转为小写
      }
      return null;
    },
    // 获取报表列表
    getReportList() {
      this.loading = true
      const params = {
        reportType: this.searchForm.type,
        generateBy: this.searchForm.generateBy || '',
        startDate: this.searchForm.dateRange[0] || '',
        endDate: this.searchForm.dateRange[1] || '',
        pageNum: this.pageNum,
        pageSize: this.pageSize
      }
      getReportList(params).then(res => {
        const rawList = res.data || [];
        this.reportList = rawList.map(report => ({
          ...report,
          // 调用自定义的时间格式化方法处理generateTime
          generateTime: formatDateTime(report.generateTime)
        }));
        this.total = rawList.length;
        this.loading = false;
      }).catch(err => {
        this.$message.error('获取报表列表失败：' + (err.message || '未知错误'));
        this.loading = false;
        console.error('获取报表列表出错：', err);
        // 出错时清空列表
        this.reportList = [];
        this.total = 0;
      });
    },

    // 重置搜索条件
    resetSearch() {
      this.searchForm = {
        type: '',
        dateRange: []
      }
      this.pageNum = 1
      this.getReportList()
    },

    // 切换页码
    handleCurrentChange(val) {
      this.pageNum = val
      this.getReportList()
    },

    // 切换每页条数
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.getReportList()
    },

    // 刷新报表列表
    refreshReportList() {
      this.getReportList()
      this.$message.success('已刷新报表列表')
    },

    // 第一步：点击生成按钮，先弹出名称输入框
    handleGenerateReport() {
      const defaultName = this.getDefaultReportName()
      this.$prompt('请输入报表名称', '生成新报表', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputValue: defaultName,
        inputPlaceholder: '例如：2023年用户统计报表'
      }).then(({ value }) => {
        // 输入名称后，保存名称并打开类型选择对话框
        this.tempReportName = value
        this.typeDialogVisible = true  // 显示类型选择框
      }).catch(() => {
        // 取消输入时不做任何操作
      })
    },

    // 第二步：验证报表类型是否选择
    validateType() {
      // 选择类型后自动启用确认按钮（通过:disabled控制）
    },

    // 第三步：提交生成报表请求
    submitGenerate() {
      // 显示加载状态
      this.loading = true

      // 调用生成报表接口
      generateReport({
        reportName: this.tempReportName,
        reportType: this.tempReportType
      }).then(() => {
        Message.success('报表生成任务已提交，请等待生成完成')
        // 关闭对话框并清空临时数据
        this.typeDialogVisible = false
        this.tempReportName = ''
        this.tempReportType = ''
        // 刷新报表列表
        this.getReportList()
      }).catch(err => {
        Message.error('生成报表失败：' + err.message)
        this.loading = false  // 失败时也关闭加载状态
      })
    },

    // 获取默认报表名称
    getDefaultReportName() {
      const date = new Date()
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const day = date.getDate()
      return `${year}年${month}月${day}日统计报表`
    },

    // 下载报表
    handleDownload(report) {
      this.loading = true;
      console.log('开始下载报表', '报表ID:', report.id, '报表信息:', report);

      exportReport(report.id)
        .then(res => {
          this.loading = false;
          console.log('下载接口响应成功', '完整响应对象:', res);

          // 打印响应头信息
          console.log('响应头:', res.headers);

          // 打印响应数据类型和内容
          console.log('响应数据类型:', Object.prototype.toString.call(res.data));
          console.log('响应数据大小:', res.data ? res.data.size || res.data.length : '空');

          // 验证数据类型
          const blobData = res.data || res;
          if (!(blobData instanceof Blob || blobData instanceof ArrayBuffer)) {
            console.error('响应数据不是有效的二进制格式', '实际类型:', Object.prototype.toString.call(blobData));
            this.$message.error('下载失败：响应不是有效的文件数据');
            return;
          }

          // 解析文件名
          let fileName = '报表文件.xlsx';
          const contentDisposition = (res.headers && res.headers['content-disposition']) || '';
          console.log('content-disposition头信息:', contentDisposition);

          if (contentDisposition) {
            const matches = contentDisposition.match(/filename=(.*)/);
            if (matches && matches[1]) {
              fileName = decodeURIComponent(matches[1]);
              console.log('解析到文件名:', fileName);
            } else {
              console.warn('未从content-disposition中解析到文件名');
            }
          } else {
            console.warn('响应头中没有content-disposition');
          }

          // 创建下载链接
          try {
            const url = window.URL.createObjectURL(new Blob([blobData]));
            console.log('创建下载链接成功:', url);

            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();

            // 清理资源
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
            console.log('文件下载触发成功');
            this.$message.success('报表下载成功');
          } catch (createErr) {
            console.error('创建下载链接失败:', createErr);
            this.$message.error('下载失败：创建文件链接出错');
          }
        })
        .catch(err => {
          this.loading = false;
          console.error('下载接口请求失败', '错误对象:', err);

          // 详细错误信息
          let errorMsg = '未知错误';
          if (err.response) {
            console.error('错误响应状态码:', err.response.status);
            console.error('错误响应数据:', err.response.data);
            errorMsg = `状态码: ${err.response.status}, 信息: ${(err.response.data && err.response.data.msg) || '无详细信息'}`;
          } else if (err.request) {
            console.error('请求已发送但无响应:', err.request);
            errorMsg = '请求已发送，但未收到响应';
          } else {
            console.error('请求配置错误:', err.message);
            errorMsg = err.message || '请求失败';
          }

          this.$message.error('报表下载失败：' + errorMsg);
        });
    },

    // 查看报表
    handleView(report) {
      this.loading = true
      // 调用查看报表接口获取详细信息
      viewReport(report.id).then(res => {
        this.loading = false
        this.currentReport = {
          ...res.data,
          generateTime: formatDateTime(res.data.generateTime)
        }
        this.viewDialogVisible = true
      }).catch(err => {
        this.loading = false
        Message.error('查看报表失败：' + err.message)
      })
    },

    // 删除报表
    handleDelete(report) {
      MessageBox.confirm(`确定要删除报表【${report.reportName}】吗？`, '删除确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteReport(report.id).then(() => {
          Message.success('报表删除成功')
          this.getReportList()
        }).catch(err => {
          Message.error('报表删除失败：' + err.message)
        })
      }).catch(() => {
        // 取消删除
      })
    }
  },
}
</script>

<style scoped>
.search-form {
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.report-view-container {
  padding: 10px 0;
}

.report-view-container p {
  margin: 10px 0;
}

.report-preview {
  margin-top: 20px;
  padding: 15px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}
</style>
