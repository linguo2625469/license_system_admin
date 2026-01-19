<script setup>
import { usePagination } from "@@/composables/usePagination"
import { Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { getSoftwareListApi } from "@/pages/software/apis"
import { forceOfflineApi, getOnlineDevicesApi } from "./apis"

defineOptions({
  name: "Online"
})

const loading = ref(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 软件列表
const softwareList = ref([])

// 获取软件列表
function getSoftwareList() {
  getSoftwareListApi({ page: 1, limit: 100 }).then((res) => {
    softwareList.value = res.data.items
  })
}

// #region 查询
const tableData = ref([])

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  softwareId: undefined
})

function getTableData() {
  loading.value = true
  getOnlineDevicesApi({
    page: paginationData.currentPage,
    limit: paginationData.pageSize,
    softwareId: searchData.softwareId || undefined
  }).then((res) => {
    paginationData.total = res.data.total
    // 处理嵌套的数据结构
    tableData.value = (res.data.devices || []).map((item) => {
      return {
        id: item.sessionId,
        deviceId: item.deviceId,
        fingerprint: item.device?.fingerprint || "",
        authCode: item.authCode?.code || "",
        ip: item.ip,
        loginTime: item.loginTime,
        lastHeartbeat: item.lastHeartbeat,
        onlineDuration: item.onlineDuration,
        platform: item.device?.platform || "",
        osVersion: item.device?.osVersion || ""
      }
    })
  }).catch(() => {
    tableData.value = []
  }).finally(() => {
    loading.value = false
  })
}

function handleSearch() {
  paginationData.currentPage === 1 ? getTableData() : (paginationData.currentPage = 1)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// #region 强制下线
function handleForceOffline(row) {
  ElMessageBox.confirm(
    `确认强制下线设备：${row.fingerprint.substring(0, 16)}...？`,
    "强制下线",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    forceOfflineApi(row.id).then(() => {
      ElMessage.success("强制下线成功")
      getTableData()
    })
  })
}
// #endregion

// #region 复制
function handleCopy(text, label) {
  navigator.clipboard.writeText(text).then(() => {
    ElMessage.success(`${label}已复制到剪贴板`)
  }).catch(() => {
    ElMessage.error("复制失败")
  })
}
// #endregion

// 计算在线时长
function getOnlineDuration(seconds) {
  if (!seconds) return "-"
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  }
  return `${minutes}分钟`
}

// 监听分页参数的变化
watch([() => paginationData.currentPage, () => paginationData.pageSize], getTableData, { immediate: true })

// 初始化时获取软件列表
onMounted(() => {
  getSoftwareList()
})

// 自动刷新（每30秒）
let refreshTimer = null
onMounted(() => {
  refreshTimer = setInterval(() => {
    getTableData()
  }, 30000)
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
})
</script>

<template>
  <div class="app-container">
    <el-card v-loading="loading" shadow="never" class="search-wrapper">
      <el-form ref="searchFormRef" :inline="true" :model="searchData">
        <el-form-item prop="softwareId" label="软件">
          <el-select v-model="searchData.softwareId" placeholder="请选择" clearable style="width: 200px">
            <el-option
              v-for="item in softwareList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetSearch">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    <el-card v-loading="loading" shadow="never">
      <div class="toolbar-wrapper">
        <div>
          <el-alert
            title="在线设备列表每30秒自动刷新"
            type="info"
            :closable="false"
            show-icon
          />
        </div>
        <div>
          <el-tooltip content="刷新当前页">
            <el-button type="primary" :icon="RefreshRight" circle @click="getTableData" />
          </el-tooltip>
        </div>
      </div>
      <div class="table-wrapper">
        <el-table :data="tableData">
          <el-table-column prop="id" label="会话ID" width="100" align="center" />
          <el-table-column prop="deviceId" label="设备ID" width="100" align="center" />
          <el-table-column prop="fingerprint" label="设备指纹" align="center" min-width="200">
            <template #default="scope">
              <div class="copy-cell">
                <span class="text-ellipsis">{{ scope.row.fingerprint }}</span>
                <el-button
                  type="primary"
                  text
                  size="small"
                  @click="handleCopy(scope.row.fingerprint, '设备指纹')"
                >
                  复制
                </el-button>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="authCode" label="授权码" align="center" min-width="180">
            <template #default="scope">
              <div class="copy-cell">
                <span class="text-ellipsis">{{ scope.row.authCode }}</span>
                <el-button
                  type="primary"
                  text
                  size="small"
                  @click="handleCopy(scope.row.authCode, '授权码')"
                >
                  复制
                </el-button>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="ip" label="IP地址" align="center" width="150" />
          <el-table-column prop="loginTime" label="登录时间" align="center" width="180" />
          <el-table-column label="在线时长" align="center" width="120">
            <template #default="scope">
              {{ getOnlineDuration(scope.row.onlineDuration) }}
            </template>
          </el-table-column>
          <el-table-column prop="lastHeartbeat" label="最后心跳" align="center" width="180" />
          <el-table-column fixed="right" label="操作" width="120" align="center">
            <template #default="scope">
              <el-button type="danger" text bg size="small" @click="handleForceOffline(scope.row)">
                强制下线
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pager-wrapper">
        <el-pagination
          background
          :layout="paginationData.layout"
          :page-sizes="paginationData.pageSizes"
          :total="paginationData.total"
          :page-size="paginationData.pageSize"
          :current-page="paginationData.currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.search-wrapper {
  margin-bottom: 20px;
  :deep(.el-card__body) {
    padding-bottom: 2px;
  }
}

.toolbar-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-wrapper {
  margin-bottom: 20px;
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}

.copy-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  .text-ellipsis {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
