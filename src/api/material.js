import request from '@/utils/request'
const path='/material/'

/**
 * 1. 获取物料列表（分页）- 对应后端实际路径：/api/material/list
 */
export function getMaterialList(params) {
  return request({
    url: path+'list',
    method: 'get',
    params
  })
}

/**
 * 2. 单个删除物料 - 对应后端实际路径：/api/material/delete
 */
export function deleteMaterial(id) {
  return request({
    url: '/material/delete', // 添加 /api 前缀
    method: 'post',
    data: { id } 
  })
}

/**
 * 3. 批量删除物料 - 对应后端实际路径：/api/material/batchDelete
 */
export function batchDeleteMaterial(ids) {
  return request({
    url: '/material/batchDelete', 
    method: 'post',
    data: ids 
  })
}

/**
 * 4. 获取物料类型 - 对应后端实际路径：/api/material/category
 */
export function getMaterialCategory() {
  return request({
    url: '/material/category', 
    method: 'get'
  })
}

/**
 * 5. 导入物料 - 对应后端实际路径：/api/material/import
 */
export function importMaterial(formData) {
  return request({
    url: '/material/import', 
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' } 
  })
}

/**
 * 6. 导出物料 
 */
export function exportMaterialList(params) {
  return request({
    url: '/material/export',  
    method: 'get',
    params,
    responseType: 'blob' // 导出文件需指定blob类型
  })
}

export function getMaterialById(id) {
  return request({
    url: `/material/${id}`, 
    method: 'get'
  })
}

// 2. 新增/补充：获取仓库列表（必须与上面格式一致）
export function getWarehouseList() {
  return request({
    url: '/material/warehouse/list', // 替换为你的后端仓库列表接口地址
    method: 'get'
  })
}

// 3. 新增/补充：获取供应商列表（必须与上面格式一致）
export function getSupplierList() {
  return request({
    url: '/material/supplier/list', // 替换为你的后端供应商列表接口地址
    method: 'get'
  })
}


export function checkMaterialCodeExists(params) {
  return request({
    url: '/material/checkCode',
    method: 'get',
    params // { materialCode: 'xxx' }
  })
}

export function saveMaterial(data) {
  return request({
    url: '/material/save',
    method: 'post',
    data
  })
}

export function updateMaterial(data) {
  return request({
    url: '/material/update',
    method: 'post',
    data
  })
}