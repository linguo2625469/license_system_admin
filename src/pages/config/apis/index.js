import { request } from "@/http/axios"

/** 获取系统配置 */
export function getConfigApi() {
  return request({
    url: "admin/config",
    method: "get"
  })
}

/** 更新系统配置 */
export function updateConfigApi(data) {
  return request({
    url: "admin/config",
    method: "put",
    data
  })
}
