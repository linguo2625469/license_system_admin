<script setup>
import { usePagination } from "@@/composables/usePagination"
import { Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import { getLicensesListApi } from "@/pages/licenses/apis"
import { getPointsLogsApi } from "../apis"

defineOptions({
  name: "LogsPoints"
})

const loading = ref(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 授权码列表（用于搜索）
const authCodeList = ref([])
const selectedAuthCodeId = ref(null)

async function getAuthCodeList() {
  try {
    const res = await getLicensesListApi({ page: 1, limit: 100, isPointCard: true })
    authCodeList.value = res.data.items || []
  } catch {
    ElMessage.error("获取授权码列表失败")
  }
}

// 搜索表单
const searchFormRef = useTemplateRef("searchFormRef")
const searchData = reactive({
  startTime: "",
  endTime: ""
})

// 扣点日志数据
const pointsLogsData = ref([])

async function getPointsLogsData() {
  loading.value = true
  try {
    const res = await getPointsLogsApi({
      authCodeId: selectedAuthCodeId.value || undefined,
      startTime: searchData.startTime || undefined,
      endTime: searchData.endTime || undefined,
      page: paginationData.currentPage,
      limit: paginationData.pageSize
    })
    pointsLogsData.value = res.data.items || res.data.list || []
    paginationData.total = res.data.pagination?.total || res.data.total || 0
  } catch {
    pointsLogsData.value = []
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  paginationData.currentPage === 1 ? getPointsLogsData() : (paginationData.currentPage = 1)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  selectedAuthCodeId.value = null
  handleSearch()
}

// 监听授权码切换和分页变化
watch(selectedAuthCodeId, () => {
  paginationData.currentPage = 1
  getPointsLogsData()
})

watch([() => paginationData.currentPage, () => paginationData.pageSize], getPointsLogsData)

onMounted(() => {
  getAuthCodeList()
  getPointsLogsData()
})
</script>

<template>
  <div class="app-container">
    <el-card shadow="never" class="authcode-selector">
      <el-form :inline="true">
        <el-form-item label="选择授权码">
          <el-select
            v-model="selectedAuthCodeId"
            placeholder="请选择授权码（可选）"
            clearable
            filterable
            style="width: 300px"
          >
            <el-option
              v-for="item in authCodeList"
              :key="item.id"
              :label="`${item.code} (剩余: ${item.remainingPoints})`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card v-loading="loading" shadow="never" class="search-wrapper">
      <el-form ref="searchFormRef" :inline="true" :model="searchData">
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
          <el-button type="primary" :icon="RefreshRight" circle @click="getPointsLogsData" />
        </el-tooltip>
      </div>
      <div class="table-wrapper">
        <el-table :data="pointsLogsData">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="authCode" label="授权码" align="center" width="200" />
          <el-table-column prop="deductType" label="扣点类型" align="center" width="120">
            <template #default="scope">
              <el-tag v-if="scope.row.deductType === 'per_use'" type="info">
                按次数
              </el-tag>
              <el-tag v-else-if="scope.row.deductType === 'per_hour'" type="warning">
                按小时
              </el-tag>
              <el-tag v-else-if="scope.row.deductType === 'per_day'" type="success">
                按天
              </el-tag>
              <el-tag v-else>
                {{ scope.row.deductType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="deductAmount" label="扣除点数" align="center" width="100" />
          <el-table-column prop="remainingPoints" label="剩余点数" align="center" width="100" />
          <el-table-column prop="reason" label="原因" align="center" min-width="150" show-overflow-tooltip />
          <el-table-column prop="createdAt" label="扣点时间" align="center" width="180" />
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
.authcode-selector {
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
