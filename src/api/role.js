import request from '@/utils/request'

export function getRoleList(params) {
  return request({
    url: '/sys/role/list',
    method: 'get',
    params
  })
}

export function getAllRoles() {
  return request({
    url: '/sys/role/all',
    method: 'get'
  })
}

export function getRoleById(id) {
  return request({
    url: `/sys/role/${id}`,
    method: 'get'
  })
}

export function addRole(data) {
  return request({
    url: '/sys/role',
    method: 'post',
    data: data
  })
}

export function updateRole(data) {
  return request({
    url: '/sys/role',
    method: 'put',
    data: data
  })
}

export function deleteRole(id) {
  return request({
    url: `/sys/role/${id}`,
    method: 'delete'
  })
}