import { request } from "@/http/axios"

/** 获取软件列表 */
export function getSoftwareListApi(params) {
  return request({
    url: "admin/software",
    method: "get",
    params
  })
}
