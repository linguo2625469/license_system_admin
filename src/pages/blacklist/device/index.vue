<script setup>
import { getSoftwareListApi } from "@@/apis/software"
import { CirclePlus, RefreshRight } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { cloneDeep } from "lodash-es"
import { addDeviceBlacklistApi, getDeviceBlacklistApi, removeDeviceBlacklistApi } from "../apis"

defineOptions({
  name: "BlacklistDevice"
})

const loading = ref(false)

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

watch(selectedSoftwareId, () => {
  getDeviceBlacklistData()
})

// 设备黑名单
const deviceBlacklistData = ref([])
const deviceDialogVisible = ref(false)
const deviceFormRef = useTemplateRef("deviceFormRef")
const DEFAULT_DEVICE_FORM = {
  fingerprint: "",
  reason: ""
}
const deviceFormData = ref(cloneDeep(DEFAULT_DEVICE_FORM))
const deviceFormRules = {
  fingerprint: [{ required: true, trigger: "blur", message: "请输入设备指纹" }],
  reason: [{ required: true, trigger: "blur", message: "请输入原因" }]
}

async function getDeviceBlacklistData() {
  if (!selectedSoftwareId.value) return
  loading.value = true
  try {
    const res = await getDeviceBlacklistApi({
      softwareId: selectedSoftwareId.value
    })
    deviceBlacklistData.value = res.data.items || []
  } catch {
    deviceBlacklistData.value = []
  } finally {
    loading.value = false
  }
}

function handleAddDeviceBlacklist() {
  deviceFormRef.value?.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      await addDeviceBlacklistApi({
        ...deviceFormData.value,
        softwareId: selectedSoftwareId.value
      })
      ElMessage.success("添加成功")
      deviceDialogVisible.value = false
      getDeviceBlacklistData()
    } finally {
      loading.value = false
    }
  })
}

function handleRemoveDeviceBlacklist(row) {
  ElMessageBox.confirm(`确认移除设备黑名单：${row.fingerprint}？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    await removeDeviceBlacklistApi(row.id)
    ElMessage.success("移除成功")
    getDeviceBlacklistData()
  })
}

function resetDeviceForm() {
  deviceFormRef.value?.clearValidate()
  deviceFormData.value = cloneDeep(DEFAULT_DEVICE_FORM)
}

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

    <el-card v-loading="loading" shadow="never">
      <div class="toolbar-wrapper">
        <el-button type="primary" :icon="CirclePlus" @click="deviceDialogVisible = true">
          添加设备黑名单
        </el-button>
        <el-tooltip content="刷新">
          <el-button type="primary" :icon="RefreshRight" circle @click="getDeviceBlacklistData" />
        </el-tooltip>
      </div>
      <div class="table-wrapper">
        <el-table :data="deviceBlacklistData">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="fingerprint" label="设备指纹" align="center" min-width="300" show-overflow-tooltip />
          <el-table-column prop="reason" label="原因" align="center" min-width="200" show-overflow-tooltip />
          <el-table-column prop="createdAt" label="添加时间" align="center" width="180" />
          <el-table-column fixed="right" label="操作" width="100" align="center">
            <template #default="scope">
              <el-button type="danger" text bg size="small" @click="handleRemoveDeviceBlacklist(scope.row)">
                移除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 添加设备黑名单对话框 -->
    <el-dialog
      v-model="deviceDialogVisible"
      title="添加设备黑名单"
      width="500px"
      @closed="resetDeviceForm"
    >
      <el-form ref="deviceFormRef" :model="deviceFormData" :rules="deviceFormRules" label-width="100px">
        <el-form-item prop="fingerprint" label="设备指纹">
          <el-input v-model="deviceFormData.fingerprint" placeholder="请输入设备指纹" />
        </el-form-item>
        <el-form-item prop="reason" label="原因">
          <el-input
            v-model="deviceFormData.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入添加到黑名单的原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="deviceDialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleAddDeviceBlacklist">
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.software-selector {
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
</style>
