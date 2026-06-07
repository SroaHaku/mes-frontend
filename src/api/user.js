import request from '@/utils/request'

export function login(loginForm) {
  return request({
    url: '/sys/user/login',
    method: 'post',
    data: loginForm
  })
}

export function logout() {
  return Promise.resolve({ code: 200, msg: '退出成功' })
}

export function getUserInfo(id) {
  return request({
    url: `/sys/user/${id}`,
    method: 'get'
  })
}

export function getUserList(params) {
  return request({
    url: '/sys/user/list',
    method: 'get',
    params
  })
}

export function addUser(data) {
  return request({
    url: '/sys/user',
    method: 'post',
    data: data
  })
}

export function updateUser(data) {
  return request({
    url: '/sys/user',
    method: 'put',
    data: data
  })
}

export function deleteUser(id) {
  return request({
    url: `/sys/user/${id}`,
    method: 'delete'
  })
}

export function assignUserRole(userId, roleIds) {
  return request({
    url: `/sys/user/assignRole/${userId}`,
    method: 'post',
    data: roleIds
  })
}

export function getUserRoleIds(userId) {
  return request({
    url: `/sys/user/roleIds/${userId}`,
    method: 'get'
  })
}

export function getRoleList() {
  return request({
    url: '/sys/user/roleList',
    method: 'get'
  })
}