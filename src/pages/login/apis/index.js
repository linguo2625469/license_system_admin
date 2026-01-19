import { request } from "@/http/axios"

/** 管理员登录 */
export function loginApi(data) {
  return request({
    url: "admin/auth/login",
    method: "post",
    data
  })
}

/** 管理员登出 */
export function logoutApi() {
  return request({
    url: "admin/auth/logout",
    method: "post"
  })
}
