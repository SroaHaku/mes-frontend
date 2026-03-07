import axios from 'axios'
import { Message, MessageBox } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'

// 创建axios实例
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API || '/api', // 基础URL
  timeout: 5000 // 请求超时时间
})

// 请求拦截器：添加token
service.interceptors.request.use(
  config => {
    if (getToken()) {
      config.headers['Authorization'] = 'Bearer ' + getToken()
    }
    return config
  },
  error => {
    console.error('请求异常：', error)
    return Promise.reject(error)
  }
)

// 响应拦截器：统一处理结果
service.interceptors.response.use(
  response => {
    const res = response.data
    // 业务成功
    if (res.code === 200) {
      return res
    } else {
      // 业务失败，提示错误信息
      Message({
        message: res.msg || '操作失败',
        type: 'error',
        duration: 3 * 1000
      })
      return Promise.reject(new Error(res.msg || 'Error'))
    }
  },
  error => {
    console.error('响应异常：', error)
    // token过期，跳转登录页
    if (error.response && error.response.status === 401) {
      MessageBox.confirm(
        '登录状态已过期，请重新登录',
        '提示',
        {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        store.commit('LOGOUT')
        location.reload() // 刷新页面，跳转登录
      })
    } else {
      Message({
        message: error.message || '服务器错误',
        type: 'error',
        duration: 3 * 1000
      })
    }
    return Promise.reject(error)
  }
)

export default service