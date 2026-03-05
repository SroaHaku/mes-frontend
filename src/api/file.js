import request from '@/utils/request'

// 文件上传
export function uploadFile(data, config = {}) {
  return request({
    url: '/file/upload',
    method: 'post',
    data,
    ...config // 透传配置（如 onUploadProgress）
  })
}

// 获取文件列表
export function getFileList(params) {
  return request({
    url: '/file/list',
    method: 'get',
    params
  })
}

/**
 * 下载文件
 * @param {number} id - 文件ID
 */
export function downloadFile(id) {
  return request({
    url: `/file/download/${id}`,
    method: 'get',
    responseType: 'blob' // 重要，用于下载文件
  })
}

/**
 * 删除文件
 * @param {number} id - 文件ID
 */
export function deleteFile(id) {
  return request({
    url: `/file/${id}`,
    method: 'delete'
  })
}

// 分片上传 - 检查分片是否已存在
export function checkChunk(params) {
  return request({
    url: '/file/chunk/check', // 需与后端接口地址一致
    method: 'get', // 通常用GET，传fileMd5和chunkIndex参数
    params // 参数格式：{ fileMd5: 'xxx', chunkIndex: 0 }
  })
}

// 分片上传 - 上传单个分片
export function uploadChunk(data) {
  return request({
    url: '/file/chunk/upload', // 需与后端接口地址一致
    method: 'post', // 必须用POST，传FormData
    data // 数据格式：FormData（包含file、fileMd5、chunkIndex、totalChunks）
  })
}

// 分片上传 - 合并所有分片
export function mergeChunks(data) {
  return request({
    url: '/file/chunk/merge', // 需与后端接口地址一致
    method: 'post', // 用POST传合并参数
    data // 参数格式：{ fileMd5: 'xxx', fileName: 'xxx', totalSize: 123456 }
  })
}