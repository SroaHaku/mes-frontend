import axios from 'axios'
import store from '@/store'
import { MessageBox, Message } from 'element-ui'

// 创建 axios 实例
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // 基础路径
  timeout: 5000 // 超时时间
})

// 请求拦截器：安全获取 token
service.interceptors.request.use(
  config => {
    // 安全访问：先判断 store.getters.token 是否存在
    const token = store.getters.token
    if (token) {
      // 给请求头添加 token（根据后端要求调整字段名，如 Authorization/Bearer）
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => {
    console.error('请求拦截器错误：', error)
    return Promise.reject(error)
  }
)

// 响应拦截器：处理 token 失效
service.interceptors.response.use(
  response => {
    const res = response.data
    // 假设后端返回 code !== 200 为错误
    if (res.code !== 200) {
      Message({
        message: res.message || '请求失败',
        type: 'error',
        duration: 5 * 1000
      })
      // token 失效场景（根据后端码值调整）
      if (res.code === 401) {
        MessageBox.confirm(
          '登录状态已失效，请重新登录',
          '确认退出',
          {
            confirmButtonText: '重新登录',
            cancelButtonText: '取消',
            type: 'warning'
          }
        ).then(() => {
          store.dispatch('FedLogOut').then(() => {
            location.reload() // 刷新页面重新登录
          })
        })
      }
      return Promise.reject(new Error(res.message || 'Error'))
    } else {
      return res
    }
  },
  error => {
    console.error('响应拦截器错误：', error)
    Message({
      message: error.message || '请求失败',
      type: 'error',
      duration: 5 * 1000
    })
    return Promise.reject(error)
  }
)

export default service