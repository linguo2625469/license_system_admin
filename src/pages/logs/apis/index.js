import { request } from "@/http/axios"

/** 获取授权日志 */
export function getAuthLogsApi(params) {
  return request({
    url: "admin/logs/auth",
    method: "get",
    params
  })
}

/** 获取扣点日志 */
export function getPointsLogsApi(params) {
  return request({
    url: "admin/logs/points",
    method: "get",
    params
  })
}
