import { request } from "@/http/axios"

// ========== 设备黑名单 ==========
/** 添加设备到黑名单 */
export function addDeviceBlacklistApi(data) {
  return request({
    url: "admin/blacklist/devices",
    method: "post",
    data
  })
}

/** 移除设备黑名单 */
export function removeDeviceBlacklistApi(id) {
  return request({
    url: `admin/blacklist/devices/${id}`,
    method: "delete"
  })
}

// ========== IP 黑名单 ==========
/** 添加 IP 到黑名单 */
export function addIpBlacklistApi(data) {
  return request({
    url: "admin/blacklist/ips",
    method: "post",
    data
  })
}

/** 移除 IP 黑名单 */
export function removeIpBlacklistApi(id) {
  return request({
    url: `admin/blacklist/ips/${id}`,
    method: "delete"
  })
}

// ========== 获取黑名单列表 ==========
/** 获取设备黑名单列表 */
export function getDeviceBlacklistApi(params) {
  return request({
    url: "admin/blacklist/devices",
    method: "get",
    params
  })
}
/** 获取 IP 黑名单列表 */
export function getIpBlacklistApi(params) {
  return request({
    url: "admin/blacklist/ips",
    method: "get",
    params
  })
}
