<template>
  <PageContainer title="文件上传">
    <template #actions>
      <el-button type="primary" @click="handleUploadAll" :disabled="isAllUploading">
        <i class="el-icon-upload"></i> 开始上传
      </el-button>
      <el-button @click="clearFiles" :disabled="isAllUploading">清空列表</el-button>
    </template>

    <!-- 上传区域 -->
    <el-upload class="upload-area" ref="upload" action="" :auto-upload="false" :file-list="fileList"
      :on-change="handleFileChange" :on-remove="handleFileRemove" :limit="5" :on-exceed="handleExceed" drag>
      <i class="el-icon-upload"></i>
      <div class="el-upload__text">点击或拖拽文件到此处上传（最多5个文件）</div>
      <div class="el-upload__tip" slot="tip">
        支持上传jpg/png/pdf/doc等格式文件，<span style="color:#f56c6c">≤10MB文件直接上传，>10MB文件自动分片上传</span>
      </div>
    </el-upload>

    <!-- 文件列表表格 -->
    <el-table :data="uploadFileList" border style="margin-top: 20px" v-if="uploadFileList.length > 0">
      <el-table-column prop="name" label="文件名" width="300"></el-table-column>
      <el-table-column prop="size" label="文件大小" width="120">
        <template slot-scope="scope">{{ formatFileSize(scope.row.size) }}</template>
      </el-table-column>
      <el-table-column prop="type" label="文件类型" width="120"></el-table-column>
      <el-table-column prop="originalName" label="存储文件名" width="350">
        <template slot-scope="scope">{{ scope.row.originalName || '-' }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="220">
        <template slot-scope="scope">
          <!-- 普通上传/合并中进度 -->
          <el-progress v-if="scope.row.uploading || scope.row.merging" :percentage="scope.row.percentage"
            :stroke-width="4" style="width: 180px"></el-progress>
          <!-- 分片上传进度（显示“分片x/y”） -->
          <div v-else-if="scope.row.chunkUploading" style="width:180px">
            <el-progress :percentage="scope.row.percentage" :stroke-width="4" style="margin-bottom:5px"></el-progress>
            <span style="font-size:12px">分片{{ scope.row.uploadedChunks }}/{{ scope.row.totalChunks }}</span>
          </div>
          <span v-else-if="scope.row.success" style="color: #67c23a">上传成功</span>
          <span v-else-if="scope.row.error" style="color: #f56c6c">上传失败</span>
          <span v-else>等待上传</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template slot-scope="scope">
          <el-button type="text" size="small" text-color="#409eff" @click="handleDownload(scope.row)"
            v-if="scope.row.success && scope.row.id" style="margin-right: 10px">
            下载
          </el-button>
          <el-button type="text" size="small" text-color="#f56c6c" @click="handleRemove(scope.row)"
            v-if="!scope.row.uploading && !scope.row.chunkUploading && !scope.row.merging">
            移除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import { uploadFile, downloadFile, checkChunk, uploadChunk, mergeChunks } from '@/api/file'
import { Message, MessageBox } from 'element-ui'
import SparkMD5 from 'spark-md5' // 需安装：npm install spark-md5

// 日志工具
const logger = {
  log: (message, data) => console.log(`[文件上传] ${new Date().toLocaleTimeString()} - ${message}`, data || ''),
  error: (message, error) => console.error(`[文件上传错误] ${new Date().toLocaleTimeString()} - ${message}`, error || '')
}

export default {
  components: { PageContainer },
  data() {
    return {
      fileList: [],
      uploadFileList: [],
      // 核心配置：10MB阈值，5MB分片大小（可根据需求调整）
      splitThreshold: 10 * 1024 * 1024, // 10MB 阈值
      chunkSize: 5 * 1024 * 1024       // 5MB/分片（建议小于等于后端配置）
    }
  },
  computed: {
    // 判断是否有文件正在上传（普通/分片/合并）
    isAllUploading() {
      return this.uploadFileList.some(file =>
        file.uploading || file.chunkUploading || file.merging
      )
    }
  },
  methods: {
    // 文件列表变化时处理
    handleFileChange(file, fileList) {
      this.fileList = fileList
      this.uploadFileList = fileList.map(f => {
        const existingFile = this.uploadFileList.find(item => item.id === f.uid)
        const newFile = {
          id: f.uid,
          name: f.name,
          size: f.size,
          type: this.getFileType(f.name),
          raw: f.raw,
          originalName: '',
          fileMd5: '',
          totalChunks: 0,        // 总分片数
          uploadedChunks: 0,     // 已上传分片数
          uploading: false,      // 普通上传中
          chunkUploading: false, // 分片上传中
          merging: false,        // 合并中
          percentage: 0,
          success: false,
          error: false,
          ...existingFile
        }
        // 计算大文件总分片数
        if (newFile.size > this.splitThreshold) {
          newFile.totalChunks = Math.ceil(newFile.size / this.chunkSize)
        }
        return newFile
      })
    },

    // 移除文件
    handleFileRemove(file, fileList) {
      this.fileList = fileList
      this.uploadFileList = this.uploadFileList.filter(item => item.id !== file.uid)
    },

    // 文件数量超限处理
    handleExceed(files, fileList) {
      this.$message.warning(`最多上传5个文件，本次选择了${files.length}个，当前共${files.length + fileList.length}个`)
    },

    // 清空文件列表
    clearFiles() {
      if (this.uploadFileList.length === 0) return

      MessageBox.confirm(
        '确定清空所有文件？已上传成功的文件不会被删除',
        '提示',
        { type: 'warning' }
      ).then(() => {
        this.$refs.upload.clearFiles()
        this.fileList = []
        this.uploadFileList = []
      })
    },

    // 批量上传处理
    handleUploadAll() {
      const pendingFiles = this.uploadFileList.filter(file =>
        !file.success && !file.uploading && !file.chunkUploading && !file.merging
      )

      if (pendingFiles.length === 0) {
        Message.warning('没有待上传的文件')
        return
      }

      // 根据文件大小选择上传方式
      pendingFiles.forEach(file => {
        if (file.size <= this.splitThreshold) {
          this.uploadNormal(file) // 普通上传
        } else {
          this.uploadByChunk(file) // 分片上传
        }
      })
    },

    // 普通上传（≤10MB）
    uploadNormal(file) {
      logger.log(`开始普通上传：${file.name}`)
      const formData = new FormData()
      formData.append('file', file.raw)

      // 更新状态
      file.uploading = true
      file.percentage = 0
      file.success = false
      file.error = false

      uploadFile(formData, {
        onUploadProgress: e => {
          if (e.total) {
            file.percentage = Math.round((e.loaded / e.total) * 100)
          }
        }
      }).then(res => {
        Object.assign(file, {
          ...res.data,
          uploading: false,
          success: true,
          percentage: 100
        })
        Message.success(`文件「${file.name}」上传成功`)
      }).catch(err => {
        file.uploading = false
        file.error = true
        Message.error(`文件「${file.name}」上传失败：${err.message || '服务器异常'}`)
      })
    },

    // 分片上传（>10MB）
    async uploadByChunk(file) {
      try {
        logger.log(`开始分片上传：${file.name}，大小：${this.formatFileSize(file.size)}`)
        file.chunkUploading = true
        file.percentage = 0
        file.error = false
        Message.info(`正在处理文件「${file.name}」，请稍候...`)

        // 1. 计算文件MD5（用于分片标识）
        const fileMd5 = await this.calculateMd5(file.raw, progress => {
          file.percentage = Math.round(progress * 10) // MD5计算占10%进度
        })
        file.fileMd5 = fileMd5

        // 2. 检查已上传分片（断点续传）
        const uploadedChunks = []
        for (let i = 0; i < file.totalChunks; i++) {
          console.log('准备调用checkChunk，参数：', { fileMd5, chunkIndex: i })
          const { data } = await checkChunk({
            fileMd5,
            chunkIndex: i
          })
          const exists = data.success ? data.data : false
          if (exists) uploadedChunks.push(i)
        }
        file.uploadedChunks = uploadedChunks.length
        file.percentage = Math.round((uploadedChunks.length / file.totalChunks) * 90) + 10 // 分片上传占90%

        // 3. 所有分片已上传，直接合并
        if (uploadedChunks.length === file.totalChunks) {
          await this.mergeChunks(file)
          return
        }

        // 4. 上传未完成的分片
        const needUpload = []
        for (let i = 0; i < file.totalChunks; i++) {
          if (!uploadedChunks.includes(i)) needUpload.push(i)
        }
        logger.log(`文件${file.name}需上传分片：`, needUpload)

        // 串行上传分片（避免并发过高）
        for (const index of needUpload) {
          await this.uploadSingleChunk(file, index)
          file.uploadedChunks++
          file.percentage = Math.round((file.uploadedChunks / file.totalChunks) * 90) + 10
          logger.log(`分片${index}上传完成，已上传：${file.uploadedChunks}/${file.totalChunks}`)
        }

        // 5. 合并分片
        await this.mergeChunks(file)

      } catch (err) {
        file.chunkUploading = false
        file.merging = false
        file.error = true
        Message.error(`文件「${file.name}」上传失败：${err.message || '分片上传异常'}`)
      }
    },

    // 上传单个分片
    uploadSingleChunk(file, index) {
      return new Promise((resolve, reject) => {
        // 切割分片
        const start = index * this.chunkSize
        const end = Math.min(start + this.chunkSize, file.size)
        const chunk = file.raw.slice(start, end)

        const formData = new FormData()
        formData.append('file', chunk)
        formData.append('fileMd5', file.fileMd5)
        formData.append('chunkIndex', index)
        formData.append('totalChunks', file.totalChunks)
        formData.append('chunkSize', this.chunkSize)

        uploadChunk(formData).then(({ data }) => {
          if (data.success) {
            logger.log(`分片${index}上传成功：${file.name}`)
            resolve()
          } else {
            reject(new Error(`分片${index}上传失败：后端返回失败`))
          }
        }).catch(err => {
          logger.error(`分片${index}上传失败：${file.name}`, err)
          reject(err)
        })
      })
    },

    // 合并分片
    async mergeChunks(file) {
      file.merging = true
      file.percentage = 95
      logger.log(`开始合并分片：${file.name}`)
      try {
        const { data } = await mergeChunks({
          fileMd5: file.fileMd5,
          fileName: file.name,
          totalSize: file.size,
          type: file.type
        })
        Object.assign(file, {
          ...data,
          chunkUploading: false,
          merging: false,
          success: true,
          percentage: 100
        })
        Message.success(`文件「${file.name}」上传成功`)
      } catch (err) {
        file.merging = false
        file.error = true
        Message.error(`文件「${file.name}」合并失败：${err.message || '服务器合并异常'}`)
        logger.error(`分片合并失败：${file.name}`, err)
      }
    },

    // 计算文件MD5
    calculateMd5(file, progressCallback) {
      return new Promise((resolve, reject) => {
        const spark = new SparkMD5.ArrayBuffer()
        const fileReader = new FileReader()
        const chunkSize = 2 * 1024 * 1024 // 2MB/次读取
        let offset = 0

        fileReader.onload = e => {
          spark.append(e.target.result)
          offset += chunkSize

          // 通知进度
          if (progressCallback) {
            progressCallback(Math.min(offset / file.size, 1))
          }

          if (offset < file.size) {
            loadNextChunk()
          } else {
            resolve(spark.end()) // MD5计算完成
          }
        }

        fileReader.onerror = reject

        const loadNextChunk = () => {
          const blob = file.slice(offset, offset + chunkSize)
          fileReader.readAsArrayBuffer(blob)
        }

        loadNextChunk()
      })
    },

    // 下载文件
    handleDownload(file) {
      if (!file.id) {
        Message.error('文件ID不存在，无法下载')
        return
      }

      downloadFile(file.id, { responseType: 'blob' })
        .then(response => {
          const blob = new Blob([response.data])
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.download = file.name
          a.href = url
          document.body.appendChild(a)
          a.click()
          URL.revokeObjectURL(url)
          document.body.removeChild(a)
        })
        .catch(err => {
          Message.error(`下载失败：${err.message || '服务器异常'}`)
        })
    },

    // 移除文件
    handleRemove(file) {
      this.uploadFileList = this.uploadFileList.filter(item => item.id !== file.id)
      this.fileList = this.fileList.filter(item => item.uid !== file.id)
    },

    // 获取文件类型
    getFileType(fileName) {
      const dotIndex = fileName.lastIndexOf('.')
      return dotIndex > -1 ? fileName.slice(dotIndex + 1).toUpperCase() : '未知'
    },

    // 格式化文件大小
    formatFileSize(bytes) {
      if (bytes < 1024) return `${bytes} B`
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    }
  }
}
</script>

<style scoped>
.upload-area {
  border: 1px dashed #ccc;
  border-radius: 4px;
  padding: 40px 20px;
  text-align: center;
  background-color: #f9f9f9;
  margin-bottom: 20px;
}
</style>
