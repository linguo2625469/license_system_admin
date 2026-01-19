<script setup>
import { getSoftwareListApi } from "@@/apis/software"
import { usePagination } from "@@/composables/usePagination"
import { Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import { getAuthLogsApi } from "../apis"

defineOptions({
  name: "LogsAuth"
})

const loading = ref(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 软件列表
const softwareList = ref([])
const selectedSoftwareId = ref(null)

async function getSoftwareList() {
  try {
    const res = await getSoftwareListApi({ page: 1, limit: 100 })
    softwareList.value = res.data.items
    if (softwareList.value.length > 0) {
      selectedSoftwareId.value = softwareList.value[0].id
    }
  } catch {
    ElMessage.error("获取软件列表失败")
  }
}

// 搜索表单
const searchFormRef = useTemplateRef("searchFormRef")
const searchData = reactive({
  action: "",
  startTime: "",
  endTime: ""
})

// 授权日志数据
const authLogsData = ref([])

async function getAuthLogsData() {
  if (!selectedSoftwareId.value) return
  loading.value = true
  try {
    const res = await getAuthLogsApi({
      softwareId: selectedSoftwareId.value,
      action: searchData.action || undefined,
      startTime: searchData.startTime || undefined,
      endTime: searchData.endTime || undefined,
      page: paginationData.currentPage,
      limit: paginationData.pageSize
    })
    authLogsData.value = res.data.items || res.data.list || []
    paginationData.total = res.data.pagination?.total || res.data.total || 0
  } catch {
    authLogsData.value = []
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  paginationData.currentPage === 1 ? getAuthLogsData() : (paginationData.currentPage = 1)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}

// 监听软件切换和分页变化
watch(selectedSoftwareId, () => {
  paginationData.currentPage = 1
  getAuthLogsData()
})

watch([() => paginationData.currentPage, () => paginationData.pageSize], getAuthLogsData)

onMounted(() => {
  getSoftwareList()
})
</script>

<template>
  <div class="app-container">
    <el-card shadow="never" class="software-selector">
      <el-form :inline="true">
        <el-form-item label="选择软件">
          <el-select v-model="selectedSoftwareId" placeholder="请选择软件" style="width: 300px">
            <el-option
              v-for="item in softwareList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card v-loading="loading" shadow="never" class="search-wrapper">
      <el-form ref="searchFormRef" :inline="true" :model="searchData">
        <el-form-item prop="action" label="操作类型">
          <el-select v-model="searchData.action" placeholder="请选择" clearable style="width: 150px">
            <el-option label="激活" value="activate" />
            <el-option label="验证" value="verify" />
            <el-option label="换绑" value="rebind" />
          </el-select>
        </el-form-item>
        <el-form-item prop="startTime" label="开始时间">
          <el-date-picker
            v-model="searchData.startTime"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item prop="endTime" label="结束时间">
          <el-date-picker
            v-model="searchData.endTime"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 200px"
          />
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
        <div />
        <el-tooltip content="刷新当前页">
          <el-button type="primary" :icon="RefreshRight" circle @click="getAuthLogsData" />
        </el-tooltip>
      </div>
      <div class="table-wrapper">
        <el-table :data="authLogsData">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="action" label="操作类型" align="center" width="100">
            <template #default="scope">
              <el-tag v-if="scope.row.action === 'activate'" type="success">
                激活
              </el-tag>
              <el-tag v-else-if="scope.row.action === 'verify'" type="info">
                验证
              </el-tag>
              <el-tag v-else-if="scope.row.action === 'rebind'" type="warning">
                换绑
              </el-tag>
              <el-tag v-else>
                {{ scope.row.action }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="authCode" label="授权码" align="center" width="200" />
          <el-table-column prop="fingerprint" label="设备指纹" align="center" min-width="250" show-overflow-tooltip />
          <el-table-column prop="ip" label="IP 地址" align="center" width="150" />
          <el-table-column prop="responseCode" label="响应码" align="center" width="100" />
          <el-table-column prop="responseMsg" label="响应消息" align="center" min-width="150" show-overflow-tooltip />
          <el-table-column prop="createdAt" label="操作时间" align="center" width="180" />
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
.software-selector {
  margin-bottom: 20px;
  :deep(.el-card__body) {
    padding-bottom: 2px;
  }
}

.search-wrapper {
  margin-bottom: 20px;
  :deep(.el-card__body) {
    padding-bottom: 2px;
  }
}

.toolbar-wrapper {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.table-wrapper {
  margin-bottom: 20px;
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}
</style>
