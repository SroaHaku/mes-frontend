import axios from 'axios'
import { Message, MessageBox } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'

// 创建axios实例
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // 基础地址（从环境变量获取）
  timeout: 60000 // 延长超时时间至60秒（导出文件可能较慢）
})

// 计算请求头总大小
const calculateHeaderSize = (headers) => {
  let totalSize = 0;
  Object.entries(headers).forEach(([key, value]) => {
    const keyLen = key.length;
    const valueLen = String(value).length;
    const entrySize = keyLen + valueLen + 4; // 4 = ": " + "\r\n"
    totalSize += entrySize;
  });
  return totalSize;
};

// 请求拦截器
service.interceptors.request.use(
  config => {
    const isBlobRequest = config.responseType === 'blob';
    
    const headers = {};
    
    // 基础必要头信息
    headers['Accept'] = isBlobRequest 
      ? 'application/octet-stream, application/json' 
      : 'application/json';
    
    // 内容类型处理
    if (!isBlobRequest) {
      headers['Content-Type'] = config.headers['Content-Type'] || 'application/json';
    }

    // Token处理
    const token = store.getters.token;
    const isAuthRequest = config.url.includes('/auth/login') || config.url.includes('/auth/register');
    if (token && !isAuthRequest) {
      const cleanToken = typeof token === 'string' ? token.trim() : '';
      if (cleanToken.length > 2000) {
        store.dispatch('user/logout').then(() => location.reload());
        return Promise.reject(new Error('Token异常，已重新登录'));
      }
      headers['Authorization'] = 'Bearer ' + cleanToken;
    }
    
    // 保留自定义请求头（blob类型）
    if (isBlobRequest) {
      Object.keys(config.headers).forEach(key => {
        if (key.toLowerCase().startsWith('x-') || 
            key.toLowerCase() === 'range') {
          headers[key] = config.headers[key];
        }
      });
    }

    config.headers = headers;
    
    // 检查头大小
    const headerSize = calculateHeaderSize(config.headers);
    const maxSafeSize = 8192;
    if (headerSize > maxSafeSize) {
      Message({
        message: '请求头过大，请联系开发人员优化',
        type: 'error',
        duration: 5000
      });
      return Promise.reject(new Error('请求头过大，已拦截'));
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  }
)

// 响应拦截器（核心修复：blob类型返回完整响应对象）
service.interceptors.response.use(
  response => {
    // 1. 处理blob类型响应（核心修复）
    if (response.config.responseType === 'blob') {
      const contentType = response.headers['content-type'] || '';
      
      // 1.1 如果blob实际是JSON错误（后端返回错误信息）
      if (contentType.includes('application/json')) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const errorData = JSON.parse(reader.result);
              Message({
                message: errorData.message || '文件处理失败',
                type: 'error',
                duration: 3 * 1000
              });
              reject(errorData); // 错误信息抛给catch处理
            } catch (e) {
              reject(new Error('文件处理失败：无效的错误格式'));
            }
          };
          reader.readAsText(response.data);
        });
      }
      
      // 1.2 正常的blob文件流：返回完整响应对象（包含data、status、headers）
      return response; // 关键修复：不再返回response.data，而是返回整个response
    }

    // 2. 非blob类型的正常处理逻辑（不变）
    const res = response.data;
    if (res.code !== 200) {
      Message({
        message: res.message || '请求失败',
        type: 'error',
        duration: 3 * 1000
      });

      if (res.code === 401 || res.code === 403) {
        MessageBox.confirm(
          '你已被登出，可以取消继续留在该页面，或者重新登录',
          '确定登出',
          {
            confirmButtonText: '重新登录',
            cancelButtonText: '取消',
            type: 'warning'
          }
        ).then(() => {
          store.dispatch('user/logout').then(() => location.reload());
        });
      }
      return Promise.reject(new Error(res.message || '请求失败'));
    } else {
      return res;
    }
  },
  error => {
    // 处理blob请求的错误
    if (error.config && error.config.responseType === 'blob') {
      Message({
        message: '文件下载失败',
        type: 'error',
        duration: 6000
      });
      return Promise.reject(error);
    }

    // 处理431错误
    if (error.response && error.response.status === 431) {
      Message({
        message: '请求头过大，请清理浏览器Cookie后重试',
        type: 'error',
        duration: 6000
      });

      try {
        document.cookie.split(';').forEach(cookie => {
          const [name] = cookie.trim().split('=');
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
        });
      } catch (cleanErr) {
        Message({
          message: '清理Cookie失败',
          type: 'error',
          duration: 6000
        })
      }
    } else {
      Message({
        message: error.message || '网络异常，请稍后再试',
        type: 'error',
        duration: 3 * 1000
      });
    }

    return Promise.reject(error);
  }
)

export default service