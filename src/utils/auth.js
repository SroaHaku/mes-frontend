/**
 * 令牌存储工具（localStorage）
 */
const TOKEN_KEY = 'mes_token'

// 获取令牌
export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

// 设置令牌
export function setToken(token) {
  return localStorage.setItem(TOKEN_KEY, token)
}

// 移除令牌
export function removeToken() {
  return localStorage.removeItem(TOKEN_KEY)
}