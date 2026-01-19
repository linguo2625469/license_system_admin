import { request } from "@/http/axios"

/** 获取在线设备列表 */
export function getOnlineDevicesApi(params) {
  return request({
    url: "admin/online",
    method: "get",
    params
  })
}

/** 强制设备下线 */
export function forceOfflineApi(sessionId) {
  return request({
    url: `admin/online/${sessionId}/offline`,
    method: "post"
  })
}
