<script setup>
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { cloneDeep } from "lodash-es"
import { getSoftwareListApi } from "@/pages/software/apis"
import { adjustTimeApi, deleteLicenseApi, generateLicensesApi, getLicenseDetailApi, getLicensesListApi, unbindDeviceApi, updateLicenseApi } from "./apis"

defineOptions({
  name: "Licenses"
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

// #region 生成授权码
const DEFAULT_FORM_DATA = {
  softwareId: undefined,
  count: 1,
  isPointCard: false,
  // 时长卡字段
  cardType: "month",
  duration: 1,
  activateMode: "first_use",
  // 点卡字段
  totalPoints: 100,
  deductType: "per_use",
  deductAmount: 1,
  // 共用字段
  maxDevices: 1,
  allowRebind: 3,
  singleOnline: true,
  remark: ""
}

const dialogVisible = ref(false)
const dialogTitle = ref("生成授权码")

const formRef = useTemplateRef("formRef")

const formData = ref(cloneDeep(DEFAULT_FORM_DATA))

const formRules = {
  softwareId: [{ required: true, message: "请选择软件", trigger: "change" }],
  count: [{ required: true, message: "请输入生成数量", trigger: "blur" }],
  cardType: [{ required: true, message: "请选择卡类型", trigger: "change" }],
  duration: [{ required: true, message: "请输入时长", trigger: "blur" }],
  totalPoints: [{ required: true, message: "请输入总点数", trigger: "blur" }],
  deductType: [{ required: true, message: "请选择扣点类型", trigger: "change" }],
  deductAmount: [{ required: true, message: "请输入扣点数量", trigger: "blur" }],
  maxDevices: [{ required: true, message: "请输入最大设备数", trigger: "blur" }],
  allowRebind: [{ required: true, message: "请输入允许换绑次数", trigger: "blur" }]
}

// 卡类型选项
const cardTypeOptions = [
  { label: "分钟", value: "minute" },
  { label: "小时", value: "hour" },
  { label: "天", value: "day" },
  { label: "周", value: "week" },
  { label: "月", value: "month" },
  { label: "季度", value: "quarter" },
  { label: "年", value: "year" },
  { label: "永久", value: "permanent" }
]

// 扣点类型选项
const deductTypeOptions = [
  { label: "按次数扣点", value: "per_use" },
  { label: "按小时扣点", value: "per_hour" },
  { label: "按天扣点", value: "per_day" }
]

// 激活模式选项
const activateModeOptions = [
  { label: "首次使用激活", value: "first_use" },
  { label: "定时激活", value: "scheduled" }
]

function handleGenerate() {
  formRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true

    // 构建请求数据
    const requestData = {
      softwareId: formData.value.softwareId,
      count: formData.value.count,
      isPointCard: formData.value.isPointCard,
      maxDevices: formData.value.maxDevices,
      allowRebind: formData.value.allowRebind,
      singleOnline: formData.value.singleOnline,
      remark: formData.value.remark
    }

    // 根据卡类型添加不同字段
    if (formData.value.isPointCard) {
      requestData.totalPoints = formData.value.totalPoints
      requestData.deductType = formData.value.deductType
      requestData.deductAmount = formData.value.deductAmount
    } else {
      requestData.cardType = formData.value.cardType
      requestData.duration = formData.value.duration
      requestData.activateMode = formData.value.activateMode
    }

    generateLicensesApi(requestData).then((res) => {
      ElMessage.success(`成功生成 ${res.data.count} 个授权码`)
      dialogVisible.value = false
      getTableData()
    }).finally(() => {
      loading.value = false
    })
  })
}

function resetForm() {
  formRef.value?.clearValidate()
  formData.value = cloneDeep(DEFAULT_FORM_DATA)
}

function handleOpenGenerate() {
  dialogTitle.value = "生成授权码"
  dialogVisible.value = true
}
// #endregion

// #region 删
function handleDelete(row) {
  ElMessageBox.confirm(`正在删除授权码：${row.code}，确认删除？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    deleteLicenseApi(row.id).then(() => {
      ElMessage.success("删除成功")
      getTableData()
    })
  })
}
// #endregion

// #region 改
const editDialogVisible = ref(false)
const editFormRef = useTemplateRef("editFormRef")
const editFormData = ref({
  id: undefined,
  isPointCard: false,
  cardType: "",
  status: "active",
  maxDevices: 1,
  allowRebind: 3,
  singleOnline: true,
  remark: "",
  startTime: "",
  expireTime: "",
  remainingPoints: 0
})

const editFormRules = {
  status: [{ required: true, message: "请选择状态", trigger: "change" }],
  maxDevices: [{ required: true, message: "请输入最大设备数", trigger: "blur" }],
  allowRebind: [{ required: true, message: "请输入允许换绑次数", trigger: "blur" }]
}

const statusOptions = [
  { label: "未使用", value: "unused" },
  { label: "已激活", value: "active" },
  { label: "已过期", value: "expired" },
  { label: "已禁用", value: "disabled" }
]

function handleUpdate(row) {
  editDialogVisible.value = true
  editFormData.value = {
    id: row.id,
    isPointCard: row.isPointCard,
    cardType: row.cardType,
    status: row.status,
    maxDevices: row.maxDevices,
    allowRebind: row.allowRebind,
    singleOnline: row.singleOnline,
    remark: row.remark || "",
    startTime: row.startTime || "",
    expireTime: row.expireTime || "",
    remainingPoints: row.remainingPoints || 0
  }
}

function handleUpdateSubmit() {
  editFormRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true
    const { id, isPointCard, cardType, ...data } = editFormData.value

    // 根据卡类型构建请求数据
    const requestData = { ...data }

    // 如果是点卡，包含剩余点数
    if (isPointCard) {
      requestData.remainingPoints = data.remainingPoints
    }

    // 如果是时长卡且为定时激活，包含开始时间和过期时间
    if (!isPointCard && data.startTime) {
      requestData.startTime = data.startTime
    }
    if (!isPointCard && data.expireTime) {
      requestData.expireTime = data.expireTime
    }

    updateLicenseApi(id, requestData).then(() => {
      ElMessage.success("更新成功")
      editDialogVisible.value = false
      getTableData()
    }).finally(() => {
      loading.value = false
    })
  })
}

function resetEditForm() {
  editFormRef.value?.clearValidate()
}
// #endregion

// #region 调整时间
const adjustTimeDialogVisible = ref(false)
const adjustTimeFormRef = useTemplateRef("adjustTimeFormRef")
const adjustTimeFormData = ref({
  id: undefined,
  type: "add",
  value: 1,
  unit: "day",
  reason: ""
})

const adjustTimeFormRules = {
  type: [{ required: true, message: "请选择调整类型", trigger: "change" }],
  value: [{ required: true, message: "请输入调整数值", trigger: "blur" }],
  unit: [{ required: true, message: "请选择时间单位", trigger: "change" }]
}

const adjustTypeOptions = [
  { label: "增加时间", value: "add" },
  { label: "减少时间", value: "subtract" }
]

const timeUnitOptions = [
  { label: "分钟", value: "minute" },
  { label: "小时", value: "hour" },
  { label: "天", value: "day" },
  { label: "周", value: "week" },
  { label: "月", value: "month" },
  { label: "年", value: "year" }
]

function handleAdjustTime(row) {
  // 检查是否为已激活的时长卡
  if (row.isPointCard) {
    ElMessage.warning("点卡不支持时间调整")
    return
  }
  if (row.cardType === "permanent") {
    ElMessage.warning("永久卡不支持时间调整")
    return
  }
  if (row.status !== "active") {
    ElMessage.warning("只有已激活的授权码才能调整时间")
    return
  }

  adjustTimeDialogVisible.value = true
  adjustTimeFormData.value = {
    id: row.id,
    type: "add",
    value: 1,
    unit: "day",
    reason: ""
  }
}

function handleAdjustTimeSubmit() {
  adjustTimeFormRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true
    const { id, ...data } = adjustTimeFormData.value
    adjustTimeApi(id, data).then((res) => {
      const adjustment = res.data.adjustment
      ElMessage.success(`时间调整成功：${adjustment}`)
      adjustTimeDialogVisible.value = false
      getTableData()
    }).finally(() => {
      loading.value = false
    })
  })
}

function resetAdjustTimeForm() {
  adjustTimeFormRef.value?.clearValidate()
}
// #endregion

// #region 设备管理
const deviceDialogVisible = ref(false)
const deviceLoading = ref(false)
const currentLicense = ref(null)
const deviceList = ref([])

function handleViewDevices(row) {
  currentLicense.value = row
  deviceDialogVisible.value = true
  loadDeviceList(row.id)
}

function loadDeviceList(licenseId) {
  deviceLoading.value = true
  getLicenseDetailApi(licenseId).then((res) => {
    deviceList.value = res.data.devices || []
  }).catch(() => {
    deviceList.value = []
  }).finally(() => {
    deviceLoading.value = false
  })
}

function handleUnbindDevice(device) {
  ElMessageBox.confirm(
    `确认解绑设备：${device.fingerprint.substring(0, 16)}...？`,
    "强制解绑设备",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    deviceLoading.value = true
    unbindDeviceApi(currentLicense.value.id, { deviceId: device.id }).then(() => {
      ElMessage.success("设备解绑成功")
      loadDeviceList(currentLicense.value.id)
      getTableData()
    }).finally(() => {
      deviceLoading.value = false
    })
  })
}

function getDeviceStatusType(status) {
  const typeMap = {
    active: "success",
    inactive: "info",
    blacklisted: "danger"
  }
  return typeMap[status] || ""
}

function getDeviceStatusText(status) {
  const textMap = {
    active: "在线",
    inactive: "离线",
    blacklisted: "已拉黑"
  }
  return textMap[status] || status
}
// #endregion

// #region 查
const tableData = ref([])

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  softwareId: undefined,
  status: undefined,
  isPointCard: undefined
})

function getTableData() {
  loading.value = true
  getLicensesListApi({
    page: paginationData.currentPage,
    limit: paginationData.pageSize,
    softwareId: searchData.softwareId || undefined,
    status: searchData.status || undefined,
    isPointCard: searchData.isPointCard
  }).then((res) => {
    paginationData.total = res.data.pagination.total
    tableData.value = res.data.items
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

// #region 复制
function handleCopy(text, label) {
  navigator.clipboard.writeText(text).then(() => {
    ElMessage.success(`${label}已复制到剪贴板`)
  }).catch(() => {
    ElMessage.error("复制失败")
  })
}
// #endregion

// 获取状态标签类型
function getStatusType(status) {
  const typeMap = {
    unused: "",
    active: "success",
    expired: "info",
    disabled: "danger"
  }
  return typeMap[status] || ""
}

// 获取状态文本
function getStatusText(status) {
  const textMap = {
    unused: "未使用",
    active: "已激活",
    expired: "已过期",
    disabled: "已禁用"
  }
  return textMap[status] || status
}

// 监听分页参数的变化
watch([() => paginationData.currentPage, () => paginationData.pageSize], getTableData, { immediate: true })

// 初始化时获取软件列表
onMounted(() => {
  getSoftwareList()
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
        <el-form-item prop="status" label="状态">
          <el-select v-model="searchData.status" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="isPointCard" label="卡类型">
          <el-select v-model="searchData.isPointCard" placeholder="请选择" clearable style="width: 150px">
            <el-option label="时长卡" :value="false" />
            <el-option label="点卡" :value="true" />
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
          <el-button type="primary" :icon="CirclePlus" @click="handleOpenGenerate">
            生成授权码
          </el-button>
        </div>
        <div>
          <el-tooltip content="刷新当前页">
            <el-button type="primary" :icon="RefreshRight" circle @click="getTableData" />
          </el-tooltip>
        </div>
      </div>
      <div class="table-wrapper">
        <el-table :data="tableData">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="code" label="授权码" align="center" min-width="200">
            <template #default="scope">
              <div class="copy-cell">
                <span class="text-ellipsis">{{ scope.row.code }}</span>
                <el-button
                  type="primary"
                  text
                  size="small"
                  @click="handleCopy(scope.row.code, '授权码')"
                >
                  复制
                </el-button>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="softwareId" label="软件" align="center" width="120">
            <template #default="scope">
              {{ softwareList.find(s => s.id === scope.row.softwareId)?.name || scope.row.softwareId }}
            </template>
          </el-table-column>
          <el-table-column prop="isPointCard" label="卡类型" align="center" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.isPointCard ? 'warning' : 'primary'" effect="plain">
                {{ scope.row.isPointCard ? "点卡" : "时长卡" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="卡信息" align="center" min-width="150">
            <template #default="scope">
              <span v-if="scope.row.isPointCard">
                {{ scope.row.totalPoints }} 点
              </span>
              <span v-else>
                {{ scope.row.duration }} {{ scope.row.cardType }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" align="center" width="100">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)" effect="plain">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="maxDevices" label="最大设备数" align="center" width="110" />
          <el-table-column prop="usedTime" label="使用时间" align="center" width="180" />
          <el-table-column prop="expireTime" label="过期时间" align="center" width="180" />
          <el-table-column fixed="right" label="操作" width="300" align="center">
            <template #default="scope">
              <el-button
                v-if="!scope.row.isPointCard && scope.row.cardType !== 'permanent' && scope.row.status === 'active'"
                type="warning"
                text
                bg
                size="small"
                @click="handleAdjustTime(scope.row)"
              >
                调整时间
              </el-button>
              <el-button
                v-if="scope.row.status === 'active'"
                type="info"
                text
                bg
                size="small"
                @click="handleViewDevices(scope.row)"
              >
                查看设备
              </el-button>
              <el-button type="primary" text bg size="small" @click="handleUpdate(scope.row)">
                修改
              </el-button>
              <el-button type="danger" text bg size="small" @click="handleDelete(scope.row)">
                删除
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
    <!-- 生成授权码 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" label-position="left">
        <el-form-item prop="softwareId" label="选择软件">
          <el-select v-model="formData.softwareId" placeholder="请选择软件" style="width: 100%">
            <el-option
              v-for="item in softwareList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="count" label="生成数量">
          <el-input-number v-model="formData.count" :min="1" :max="1000" style="width: 100%" />
        </el-form-item>
        <el-form-item label="卡类型">
          <el-radio-group v-model="formData.isPointCard">
            <el-radio :value="false">
              时长卡
            </el-radio>
            <el-radio :value="true">
              点卡
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 时长卡配置 -->
        <template v-if="!formData.isPointCard">
          <el-form-item prop="cardType" label="时长类型">
            <el-select v-model="formData.cardType" placeholder="请选择" style="width: 100%">
              <el-option
                v-for="item in cardTypeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item v-if="formData.cardType !== 'permanent'" prop="duration" label="时长">
            <el-input-number v-model="formData.duration" :min="1" style="width: 100%" />
          </el-form-item>
          <el-form-item prop="activateMode" label="激活模式">
            <el-select v-model="formData.activateMode" placeholder="请选择" style="width: 100%">
              <el-option
                v-for="item in activateModeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </template>

        <!-- 点卡配置 -->
        <template v-else>
          <el-form-item prop="totalPoints" label="总点数">
            <el-input-number v-model="formData.totalPoints" :min="1" style="width: 100%" />
          </el-form-item>
          <el-form-item prop="deductType" label="扣点类型">
            <el-select v-model="formData.deductType" placeholder="请选择" style="width: 100%">
              <el-option
                v-for="item in deductTypeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item prop="deductAmount" label="扣点数量">
            <el-input-number v-model="formData.deductAmount" :min="1" style="width: 100%" />
          </el-form-item>
        </template>

        <!-- 通用配置 -->
        <el-form-item prop="maxDevices" label="最大设备数">
          <el-input-number v-model="formData.maxDevices" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item prop="allowRebind" label="允许换绑次数">
          <el-input-number v-model="formData.allowRebind" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="单设备在线">
          <el-switch v-model="formData.singleOnline" active-text="是" inactive-text="否" />
        </el-form-item>
        <el-form-item prop="remark" label="备注">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleGenerate">
          确认生成
        </el-button>
      </template>
    </el-dialog>

    <!-- 修改授权码 -->
    <el-dialog
      v-model="editDialogVisible"
      title="修改授权码"
      width="600px"
      @closed="resetEditForm"
    >
      <el-form ref="editFormRef" :model="editFormData" :rules="editFormRules" label-width="120px" label-position="left">
        <el-form-item prop="status" label="状态">
          <el-select v-model="editFormData.status" placeholder="请选择" style="width: 100%">
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="maxDevices" label="最大设备数">
          <el-input-number v-model="editFormData.maxDevices" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item prop="allowRebind" label="允许换绑次数">
          <el-input-number v-model="editFormData.allowRebind" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item prop="singleOnline" label="单设备在线">
          <el-switch v-model="editFormData.singleOnline" active-text="是" inactive-text="否" />
        </el-form-item>

        <!-- 点卡特有字段 -->
        <el-form-item v-if="editFormData.isPointCard" prop="remainingPoints" label="剩余点数">
          <el-input-number v-model="editFormData.remainingPoints" :min="0" style="width: 100%" />
        </el-form-item>

        <!-- 时长卡特有字段 -->
        <template v-if="!editFormData.isPointCard">
          <el-form-item v-if="editFormData.status === 'unused'" prop="startTime" label="开始时间">
            <el-date-picker
              v-model="editFormData.startTime"
              type="datetime"
              placeholder="选择开始时间（定时激活）"
              style="width: 100%"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
            <div class="form-tip">
              仅定时激活模式需要设置
            </div>
          </el-form-item>
          <el-form-item v-if="editFormData.status === 'active'" prop="expireTime" label="过期时间">
            <el-date-picker
              v-model="editFormData.expireTime"
              type="datetime"
              placeholder="选择过期时间"
              style="width: 100%"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
            <div class="form-tip">
              修改过期时间会直接影响授权有效期
            </div>
          </el-form-item>
        </template>

        <el-form-item prop="remark" label="备注">
          <el-input
            v-model="editFormData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleUpdateSubmit">
          确认
        </el-button>
      </template>
    </el-dialog>

    <!-- 调整时间 -->
    <el-dialog
      v-model="adjustTimeDialogVisible"
      title="调整授权码时间"
      width="500px"
      @closed="resetAdjustTimeForm"
    >
      <el-form ref="adjustTimeFormRef" :model="adjustTimeFormData" :rules="adjustTimeFormRules" label-width="100px" label-position="left">
        <el-form-item prop="type" label="调整类型">
          <el-radio-group v-model="adjustTimeFormData.type">
            <el-radio
              v-for="item in adjustTypeOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item prop="value" label="调整数值">
          <el-input-number v-model="adjustTimeFormData.value" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item prop="unit" label="时间单位">
          <el-select v-model="adjustTimeFormData.unit" placeholder="请选择" style="width: 100%">
            <el-option
              v-for="item in timeUnitOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="reason" label="调整原因">
          <el-input
            v-model="adjustTimeFormData.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入调整原因（可选）"
          />
        </el-form-item>
        <el-alert
          v-if="adjustTimeFormData.type === 'subtract'"
          title="注意：减少时间不会低于当前时间"
          type="warning"
          :closable="false"
          show-icon
        />
      </el-form>
      <template #footer>
        <el-button @click="adjustTimeDialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleAdjustTimeSubmit">
          确认调整
        </el-button>
      </template>
    </el-dialog>

    <!-- 设备管理 -->
    <el-dialog
      v-model="deviceDialogVisible"
      title="设备管理"
      width="800px"
    >
      <div v-if="currentLicense" class="device-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="授权码">
            {{ currentLicense.code }}
          </el-descriptions-item>
          <el-descriptions-item label="最大设备数">
            {{ currentLicense.maxDevices }}
          </el-descriptions-item>
          <el-descriptions-item label="已绑定设备">
            {{ deviceList.length }}
          </el-descriptions-item>
          <el-descriptions-item label="允许换绑次数">
            {{ currentLicense.allowRebind }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <el-divider />

      <el-table v-loading="deviceLoading" :data="deviceList" style="width: 100%">
        <el-table-column prop="id" label="设备ID" width="80" align="center" />
        <el-table-column prop="fingerprint" label="设备指纹" align="center" min-width="200">
          <template #default="scope">
            <span class="text-ellipsis" :title="scope.row.fingerprint">
              {{ scope.row.fingerprint }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="platform" label="平台" align="center" width="100" />
        <el-table-column prop="osVersion" label="系统版本" align="center" width="120" />
        <el-table-column prop="status" label="状态" align="center" width="100">
          <template #default="scope">
            <el-tag :type="getDeviceStatusType(scope.row.status)" effect="plain">
              {{ getDeviceStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastHeartbeat" label="最后心跳" align="center" width="180" />
        <el-table-column fixed="right" label="操作" width="100" align="center">
          <template #default="scope">
            <el-button
              type="danger"
              text
              bg
              size="small"
              @click="handleUnbindDevice(scope.row)"
            >
              解绑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!deviceLoading && deviceList.length === 0" description="暂无绑定设备" />

      <template #footer>
        <el-button @click="deviceDialogVisible = false">
          关闭
        </el-button>
      </template>
    </el-dialog>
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

.form-tip {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}

.device-info {
  margin-bottom: 16px;
}
</style>
