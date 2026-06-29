import request from '@/utils/request'
import store from '@/store' // 引入 Vuex 获取用户信息

// 1. 查询菜单列表
export function getMenuList() {
  console.log('开始获取菜单列表...')
  return request({
    url: '/sys/menu/list',
    method: 'get'
  }).then(res => {
    console.log('获取菜单列表成功:', res)
    return res
  }).catch(error => {
    console.error('获取菜单列表失败:', error)
    return Promise.reject(error)
  })
}

export function getMenuListIteration() {
  console.log('开始获取菜单列表...')
  return request({
    url: '/sys/menu/getMenuList',
    method: 'get'
  }).then(res => {
    console.log('获取菜单列表成功:', res)
    return res
  }).catch(error => {
    console.error('获取菜单列表失败:', error)
    return Promise.reject(error)
  })
}

// 2. 新增菜单
export function addMenu(data) {
  return request({
    url: '/sys/menu/add',
    method: 'post',
    data: data
  })
}

// 3. 编辑菜单
export function updateMenu(data) {
  return request({
    url: '/sys/menu/update',
    method: 'put',
    data: data
  })
}

// 4. 删除菜单
export function deleteMenu(menuId) {
  return request({
    url: `/sys/menu/delete/${menuId}`,
    method: 'delete'
  })
}

export function getUserMenuTree() {
  // 从 Vuex 获取 userId（不再依赖 localStorage）
  const userId = store.getters.userInfo.id || 1 
  return request({
    // 移除多余的 /api 前缀（和其他接口保持一致）
    url: `/sys/menu/tree/${userId}`,
    method: 'get'
  })
}

// 刷新菜单（复用getUserMenuTree）
export function refreshMenuTree() {
  return getUserMenuTree()
}

export function assignRoleMenu(roleId, menuIds) {
  return request({
    url: `/sys/menu/assignMenu/${roleId}`,
    method: 'post',
    data: menuIds
  })
}

export function getRoleMenuIds(roleId) {
  return request({
    url: `/sys/menu/roleMenuIds/${roleId}`,
    method: 'get'
  })
}