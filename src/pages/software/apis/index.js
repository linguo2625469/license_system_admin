import { request } from "@/http/axios"

/** 获取软件列表 */
export function getSoftwareListApi(params) {
  return request({
    url: "admin/software",
    method: "get",
    params
  })
}

/** 创建软件 */
export function createSoftwareApi(data) {
  return request({
    url: "admin/software",
    method: "post",
    data
  })
}

/** 获取软件详情 */
export function getSoftwareDetailApi(id) {
  return request({
    url: `admin/software/${id}`,
    method: "get"
  })
}

/** 更新软件 */
export function updateSoftwareApi(id, data) {
  return request({
    url: `admin/software/${id}`,
    method: "put",
    data
  })
}

/** 删除软件 */
export function deleteSoftwareApi(id) {
  return request({
    url: `admin/software/${id}`,
    method: "delete"
  })
}
