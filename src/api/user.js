import request from '@/utils/request'

/**
 * 用户登录
 */
export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

/**
 * 用户注册
 */
export function register(data) {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  })
}

/**
 * 获取当前登录用户信息
 */
export function getCurrentUser() {
  return request({
    url: '/auth/currentUser',
    method: 'get'
  })
}

/**
 * 获取用户列表
 */
export function getUserList(data) {
  return request({
    url: '/user/allList',
    method: 'post',
    data:data
  })
}

/**
 * 用户登出
 */
export function logout() {
  return request({
    url: '/auth/logout',
    method: 'post',
  })
}

export function updateUserStatus(id, status) {
  return request({
    url: `/user/${id}/status`,
    method: 'post',
    params: { 
      id: id, 
      status: status 
    }
  });
}

export function addUser(data) {
  return request({
    url: `/user/addUser`,
    method: 'post',
    data
  });
}

export function deleteUser(id) {
  return request({
    url: `/user/deleteUser`,
    method: 'post',
    params: { 
      id: id,       
    }
  });
}

// 获取用户详情
export function getUserById(id) {
  return request({
    url: `/user/${id}`,
    method: 'get',
  })
}

// 更新用户信息
export function updateUser(data) {
  return request({
    url: '/user/update',
    method: 'post',
    data
  })
}

//获取用户权限角色
export function getAllRoles() {
  return request({
    url: '/user/roles',
    method: 'get'
  })
}