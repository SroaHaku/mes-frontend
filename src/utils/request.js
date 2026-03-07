import axios from 'axios'
import { ElMessage } from 'element-ui'

// ===== 调试日志：确认request.js加载 =====
console.log('===== request.js 开始执行 =====')

// 创建axios实例
const service = axios.create({
  baseURL: '/api', // 匹配你的请求前缀 /api
  timeout: 5000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

// 请求拦截器：添加token
service.interceptors.request.use(
  config => {
    console.log('===== 请求拦截器：开始 =====', config.url)
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
      console.log('===== 请求拦截器：添加token =====', token)
    }
    console.log('===== 请求拦截器：完成 =====')
    return config
  },
  error => {
    console.error('===== 请求拦截器：错误 =====', error)
    return Promise.reject(error)
  }
)

// 响应拦截器：统一处理返回结果
service.interceptors.response.use(
  response => {
    console.log('===== 响应拦截器：开始 =====', response.config.url)
    const res = response.data
    console.log('===== 响应拦截器：返回数据 =====', res)
    return res
  },
  error => {
    console.error('===== 响应拦截器：错误 =====', error)
    ElMessage.error(error.message || '接口请求失败！')
    return Promise.reject(error)
  }
)

console.log('===== request.js 初始化完成 =====')

export default service