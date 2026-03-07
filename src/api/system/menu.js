// @/api/system/menu.js
import request from '@/utils/request'

// 1. 查询菜单列表
export function getMenuList() {
  return request({
    url: '/sys/menu/list',
    method: 'get'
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
  const userId = localStorage.getItem('userId') || 1 // 实际项目中从登录信息中获取
  return request({
    url: `/api/sys/menu/tree/${userId}`,
    method: 'get'
  })
}

// 刷新菜单（复用getUserMenuTree）
export function refreshMenuTree() {
  return getUserMenuTree()
}