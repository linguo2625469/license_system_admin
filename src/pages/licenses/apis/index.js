import { request } from "@/http/axios"

/** 获取授权码列表 */
export function getLicensesListApi(params) {
  return request({
    url: "admin/licenses",
    method: "get",
    params
  })
}

/** 批量生成授权码 */
export function generateLicensesApi(data) {
  return request({
    url: "admin/licenses/generate",
    method: "post",
    data
  })
}

/** 获取授权码详情 */
export function getLicenseDetailApi(id) {
  return request({
    url: `admin/licenses/${id}`,
    method: "get"
  })
}

/** 更新授权码 */
export function updateLicenseApi(id, data) {
  return request({
    url: `admin/licenses/${id}`,
    method: "put",
    data
  })
}

/** 删除授权码 */
export function deleteLicenseApi(id) {
  return request({
    url: `admin/licenses/${id}`,
    method: "delete"
  })
}

/** 强制解绑设备 */
export function unbindDeviceApi(id, data) {
  return request({
    url: `admin/licenses/${id}/unbind`,
    method: "post",
    data
  })
}

/** 调整授权码时间 */
export function adjustTimeApi(id, data) {
  return request({
    url: `admin/licenses/${id}/adjust-time`,
    method: "post",
    data
  })
}
