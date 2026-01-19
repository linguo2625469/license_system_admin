import { getToken } from "@@/utils/cache/cookies"
import axios from "axios"
import { ElMessage } from "element-plus"
import { get, merge } from "lodash-es"
import { useUserStore } from "@/pinia/stores/user"

/** 退出登录并强制刷新页面（会重定向到登录页） */
function logout() {
  useUserStore().logout()
  location.reload()
}

/** 创建请求实例 */
function createInstance() {
  // 创建一个 axios 实例命名为 instance
  const instance = axios.create()
  // 请求拦截器
  instance.interceptors.request.use(
    // 发送之前
    config => config,
    // 发送失败
    error => Promise.reject(error)
  )
  // 响应拦截器（可根据具体业务作出相应的调整）
  instance.interceptors.response.use(
    (response) => {
      // apiData 是 api 返回的数据
      const apiData = response.data
      // 二进制数据则直接返回
      const responseType = response.request?.responseType
      if (responseType === "blob" || responseType === "arraybuffer") return apiData

      // 检查响应格式是否符合规范
      if (apiData.success === undefined) {
        ElMessage.error("非本系统的接口")
        return Promise.reject(new Error("非本系统的接口"))
      }

      // 根据 success 字段判断请求是否成功
      if (apiData.success) {
        // 请求成功，返回完整的响应数据
        return apiData
      } else {
        // 请求失败，处理错误码
        const code = apiData.code
        const message = apiData.message || "操作失败"

        // 处理认证相关错误
        if (code === "E0102" || code === "E0103") {
          // JWT 令牌无效或已过期
          ElMessage.error(message)
          logout()
          return Promise.reject(new Error(message))
        }

        // 其他业务错误，显示错误消息
        ElMessage.error(message)
        return Promise.reject(new Error(message))
      }
    },
    (error) => {
      // HTTP 错误（网络错误、服务器错误等）
      // 优先检查响应中是否包含业务错误信息
      const apiData = error.response?.data

      // 如果响应数据符合业务格式，使用业务错误信息
      if (apiData && apiData.success === false && apiData.message) {
        const code = apiData.code
        const message = apiData.message

        // 处理认证相关错误
        if (code === "E0102" || code === "E0103") {
          ElMessage.error(message)
          logout()
          return Promise.reject(error)
        }

        // 显示业务错误消息
        ElMessage.error(message)
        return Promise.reject(error)
      }

      // 处理 HTTP 状态码错误
      const status = get(error, "response.status")
      let errorMessage = ""

      switch (status) {
        case 400:
          errorMessage = "请求错误"
          break
        case 401:
          errorMessage = "未授权"
          logout()
          break
        case 403:
          errorMessage = "拒绝访问"
          break
        case 404:
          errorMessage = "请求地址出错"
          break
        case 408:
          errorMessage = "请求超时"
          break
        case 500:
          errorMessage = "服务器内部错误"
          break
        case 501:
          errorMessage = "服务未实现"
          break
        case 502:
          errorMessage = "网关错误"
          break
        case 503:
          errorMessage = "服务不可用"
          break
        case 504:
          errorMessage = "网关超时"
          break
        case 505:
          errorMessage = "HTTP 版本不受支持"
          break
        default:
          // 网络错误或其他未知错误
          if (!error.response) {
            errorMessage = "网络连接失败"
          }
      }

      // 显示错误消息
      if (errorMessage) {
        ElMessage.error(errorMessage)
      }

      return Promise.reject(error)
    }
  )
  return instance
}

/** 创建请求方法 */
function createRequest(instance) {
  return (config) => {
    const token = getToken()
    // 默认配置
    const defaultConfig = {
      // 接口地址
      baseURL: import.meta.env.VITE_BASE_URL,
      // 请求头
      headers: {
        // 携带 Token
        "Authorization": token ? `Bearer ${token}` : undefined,
        "Content-Type": "application/json"
      },
      // 请求体
      data: {},
      // 请求超时
      timeout: 5000,
      // 跨域请求时是否携带 Cookies
      withCredentials: false
    }
    // 将默认配置 defaultConfig 和传入的自定义配置 config 进行合并成为 mergeConfig
    const mergeConfig = merge(defaultConfig, config)
    return instance(mergeConfig)
  }
}

/** 用于请求的实例 */
const instance = createInstance()

/** 用于请求的方法 */
export const request = createRequest(instance)
