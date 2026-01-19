import { request } from "@/http/axios"

// ========== 远程变量 ==========
/** 获取远程变量列表 */
export function getVarsListApi(params) {
  return request({
    url: "admin/cloud/vars",
    method: "get",
    params
  })
}

/** 创建远程变量 */
export function createVarApi(data) {
  return request({
    url: "admin/cloud/vars",
    method: "post",
    data
  })
}

/** 更新远程变量 */
export function updateVarApi(id, data) {
  return request({
    url: `admin/cloud/vars/${id}`,
    method: "put",
    data
  })
}

/** 删除远程变量 */
export function deleteVarApi(id) {
  return request({
    url: `admin/cloud/vars/${id}`,
    method: "delete"
  })
}

// ========== 远程开关 ==========
/** 获取远程开关列表 */
export function getSwitchesListApi(params) {
  return request({
    url: "admin/cloud/switches",
    method: "get",
    params
  })
}

/** 创建远程开关 */
export function createSwitchApi(data) {
  return request({
    url: "admin/cloud/switches",
    method: "post",
    data
  })
}

/** 更新远程开关 */
export function updateSwitchApi(id, data) {
  return request({
    url: `admin/cloud/switches/${id}`,
    method: "put",
    data
  })
}

/** 删除远程开关 */
export function deleteSwitchApi(id) {
  return request({
    url: `admin/cloud/switches/${id}`,
    method: "delete"
  })
}

// ========== 公告管理 ==========
/** 获取公告列表 */
export function getAnnouncementsListApi(params) {
  return request({
    url: "admin/cloud/announcements",
    method: "get",
    params
  })
}

/** 创建公告 */
export function createAnnouncementApi(data) {
  return request({
    url: "admin/cloud/announcements",
    method: "post",
    data
  })
}

/** 更新公告 */
export function updateAnnouncementApi(id, data) {
  return request({
    url: `admin/cloud/announcements/${id}`,
    method: "put",
    data
  })
}

/** 删除公告 */
export function deleteAnnouncementApi(id) {
  return request({
    url: `admin/cloud/announcements/${id}`,
    method: "delete"
  })
}

// ========== 版本管理 ==========
/** 获取版本列表 */
export function getVersionsListApi(params) {
  return request({
    url: "admin/cloud/versions",
    method: "get",
    params
  })
}

/** 创建版本 */
export function createVersionApi(data) {
  return request({
    url: "admin/cloud/versions",
    method: "post",
    data
  })
}

/** 更新版本 */
export function updateVersionApi(id, data) {
  return request({
    url: `admin/cloud/versions/${id}`,
    method: "put",
    data
  })
}

/** 删除版本 */
export function deleteVersionApi(id) {
  return request({
    url: `admin/cloud/versions/${id}`,
    method: "delete"
  })
}
