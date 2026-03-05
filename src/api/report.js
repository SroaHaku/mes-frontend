import request from '@/utils/request'

// 获取报表列表
export function getReportList(params) {
  return request({
    url: '/report/list',
    method: 'get',
    params
  })
}

// 生成报表
export function generateReport(data) {
  return request({
    url: '/report/generate',
    method: 'post',
    data
  })
}

// 下载报表
export function exportReport(id) {
  return request({
    url: `/report/export/${id}`,
    method: 'get',
    responseType: 'blob' // 二进制流
  })
}

/**
 * 删除报表
 * @param {number} id - 报表ID
 */
export function deleteReport(id) {
  return request({
    url: `/report/${id}`,
    method: 'delete'
  })
}

/**
 * 查看报表
 * @param {*} id 
 */
export function viewReport(id) {
  return request({
    url: `/report/${id}`,
    method: 'get'
  })
}