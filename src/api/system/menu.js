import request from '@/utils/request'

// 查询菜单列表
export function getMenuList() {
  return request({
    url: '/sys/menu/list',
    method: 'get'
  })
}

// 根据用户ID查询菜单树形结构
export function getMenuTree(userId) {
  return request({
    url: `/sys/menu/tree/${userId}`,
    method: 'get'
  })
}