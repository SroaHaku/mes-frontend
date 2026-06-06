import request from '@/utils/request'

// 用户登录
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

// 查询用户详情
export function getUserInfo(id) {
  return request({
    url: `/sys/user/${id}`,
    method: 'get'
  })
}

// 新增用户
export function addUser(data) {
  return request({
    url: '/sys/user',
    method: 'post',
    data: data
  })
}

// 修改用户
export function updateUser(data) {
  return request({
    url: '/sys/user',
    method: 'put',
    data: data
  })
}

// 删除用户
export function deleteUser(id) {
  return request({
    url: `/sys/user/${id}`,
    method: 'delete'
  })
}