/**
 * 基于 sessionStorage 存储 token
 * 核心：sessionStorage 在关闭浏览器标签页时会自动清除，符合登录状态管理需求
 */

const TOKEN_KEY = 'mes_token'

// ===== 对外暴露的 Token 操作方法 =====
export function getToken() {
  const token = sessionStorage.getItem(TOKEN_KEY)
  console.log('获取token:', token)
  return token
}

export function setToken(token) {
  console.log('设置token:', token)
  sessionStorage.setItem(TOKEN_KEY, token)
  console.log('设置后token:', sessionStorage.getItem(TOKEN_KEY))
}

export function removeToken() {
  console.log('清除token', new Error().stack)
  sessionStorage.removeItem(TOKEN_KEY)
  console.log('清除后token:', sessionStorage.getItem(TOKEN_KEY))
}