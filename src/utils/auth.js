/**
 * 基于 Cookie 存储 token（替代 localStorage）
 * 核心：设置 Cookie 时添加过期时间、路径、HttpOnly（可选），读取/删除时兼容各种场景
 */

const TOKEN_KEY = 'mes_token'
const COOKIE_EXPIRE_DAYS = 7 // token 有效期7天

/**
 * 设置 Cookie
 * @param {string} name Cookie 名
 * @param {string} value Cookie 值
 * @param {number} days 过期天数
 * @param {string} path 路径（默认/）
 */
function setCookie(name, value, days = COOKIE_EXPIRE_DAYS, path = '/') {
  if (!value) return // 避免设置空值
  const date = new Date()
  date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000))
  const expires = `expires=${date.toUTCString()}`
  // 拼接 Cookie 字符串：支持路径、过期时间、HttpOnly（生产环境建议开启）
  document.cookie = `${name}=${encodeURIComponent(value)}; ${expires}; path=${path}; SameSite=Lax`
  // 生产环境建议添加：; HttpOnly; Secure（HTTPS 下）
  // document.cookie = `${name}=${encodeURIComponent(value)}; ${expires}; path=${path}; HttpOnly; Secure; SameSite=Lax`
}

/**
 * 获取 Cookie
 * @param {string} name Cookie 名
 * @returns {string} Cookie 值（无则返回空字符串）
 */
function getCookie(name) {
  const cookieArr = document.cookie.split('; ')
  for (let i = 0; i < cookieArr.length; i++) {
    const cookiePair = cookieArr[i].split('=')
    if (name === decodeURIComponent(cookiePair[0])) {
      return decodeURIComponent(cookiePair[1]) || ''
    }
  }
  return '' // 无则返回空字符串，避免 undefined
}

/**
 * 删除 Cookie
 * @param {string} name Cookie 名
 * @param {string} path 路径（默认/）
 */
function removeCookie(name, path = '/') {
  // 设置过期时间为过去，强制删除
  setCookie(name, '', -1, path)
}

// ===== 对外暴露的 Token 操作方法 =====
export function getToken() {
  return getCookie(TOKEN_KEY)
}

export function setToken(token) {
  setCookie(TOKEN_KEY, token, COOKIE_EXPIRE_DAYS)
}

export function removeToken() {
  removeCookie(TOKEN_KEY)
}