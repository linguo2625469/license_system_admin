<script setup>
import { getSoftwareListApi } from "@@/apis/software"
import { CirclePlus, RefreshRight } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { cloneDeep } from "lodash-es"
import { createVersionApi, deleteVersionApi, getVersionsListApi, updateVersionApi } from "../apis"

defineOptions({
  name: "CloudVersions"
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
  getVersionsData()
})

// 版本管理
const versionsData = ref([])
const versionsDialogVisible = ref(false)
const versionsFormRef = useTemplateRef("versionsFormRef")
const DEFAULT_VERSION_FORM = {
  id: undefined,
  version: "",
  versionCode: null,
  title: "",
  changelog: "",
  downloadUrl: "",
  fileSize: "",
  fileMd5: "",
  forceUpdate: false,
  minVersion: "",
  status: true
}
const versionsFormData = ref(cloneDeep(DEFAULT_VERSION_FORM))
const versionsFormRules = {
  version: [{ required: true, trigger: "blur", message: "请输入版本号" }],
  versionCode: [{ required: true, trigger: "blur", message: "请输入版本代码" }],
  title: [{ required: true, trigger: "blur", message: "请输入版本标题" }],
  downloadUrl: [{ required: true, trigger: "blur", message: "请输入下载地址" }]
}

async function getVersionsData() {
  if (!selectedSoftwareId.value) return
  loading.value = true
  try {
    const res = await getVersionsListApi({ softwareId: selectedSoftwareId.value })
    versionsData.value = res.data.items
  } catch {
    versionsData.value = []
  } finally {
    loading.value = false
  }
}

function handleCreateOrUpdateVersion() {
  versionsFormRef.value?.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const data = { ...versionsFormData.value, softwareId: selectedSoftwareId.value }
      const api = versionsFormData.value.id === undefined ? createVersionApi : d => updateVersionApi(versionsFormData.value.id, d)
      await api(data)
      ElMessage.success("操作成功")
      versionsDialogVisible.value = false
      getVersionsData()
    } finally {
      loading.value = false
    }
  })
}

function handleUpdateVersion(row) {
  versionsDialogVisible.value = true
  versionsFormData.value = cloneDeep(row)
}

function handleDeleteVersion(row) {
  ElMessageBox.confirm(`确认删除版本：${row.version}？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    await deleteVersionApi(row.id)
    ElMessage.success("删除成功")
    getVersionsData()
  })
}

function resetVersionForm() {
  versionsFormRef.value?.clearValidate()
  versionsFormData.value = cloneDeep(DEFAULT_VERSION_FORM)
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
        <el-button type="primary" :icon="CirclePlus" @click="versionsDialogVisible = true">
          新增版本
        </el-button>
        <el-tooltip content="刷新">
          <el-button type="primary" :icon="RefreshRight" circle @click="getVersionsData" />
        </el-tooltip>
      </div>
      <div class="table-wrapper">
        <el-table :data="versionsData">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="version" label="版本号" align="center" width="120" />
          <el-table-column prop="versionCode" label="版本代码" align="center" width="120" />
          <el-table-column prop="title" label="标题" align="center" min-width="150" />
          <el-table-column prop="forceUpdate" label="强制更新" align="center" width="100">
            <template #default="scope">
              <el-tag v-if="scope.row.forceUpdate" type="danger">
                是
              </el-tag>
              <el-tag v-else type="info">
                否
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" align="center" width="100">
            <template #default="scope">
              <el-tag v-if="scope.row.status" type="success" effect="plain">
                启用
              </el-tag>
              <el-tag v-else type="danger" effect="plain">
                禁用
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="创建时间" align="center" width="180" />
          <el-table-column fixed="right" label="操作" width="150" align="center">
            <template #default="scope">
              <el-button type="primary" text bg size="small" @click="handleUpdateVersion(scope.row)">
                修改
              </el-button>
              <el-button type="danger" text bg size="small" @click="handleDeleteVersion(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 版本对话框 -->
    <el-dialog
      v-model="versionsDialogVisible"
      :title="versionsFormData.id === undefined ? '新增版本' : '修改版本'"
      width="600px"
      @closed="resetVersionForm"
    >
      <el-form ref="versionsFormRef" :model="versionsFormData" :rules="versionsFormRules" label-width="100px">
        <el-form-item prop="version" label="版本号">
          <el-input v-model="versionsFormData.version" placeholder="如：2.0.0" />
        </el-form-item>
        <el-form-item prop="versionCode" label="版本代码">
          <el-input-number v-model="versionsFormData.versionCode" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item prop="title" label="版本标题">
          <el-input v-model="versionsFormData.title" placeholder="请输入版本标题" />
        </el-form-item>
        <el-form-item prop="changelog" label="更新日志">
          <el-input
            v-model="versionsFormData.changelog"
            type="textarea"
            :rows="4"
            placeholder="请输入更新日志"
          />
        </el-form-item>
        <el-form-item prop="downloadUrl" label="下载地址">
          <el-input v-model="versionsFormData.downloadUrl" placeholder="请输入下载地址" />
        </el-form-item>
        <el-form-item prop="fileSize" label="文件大小">
          <el-input v-model="versionsFormData.fileSize" placeholder="如：50MB" />
        </el-form-item>
        <el-form-item prop="fileMd5" label="文件MD5">
          <el-input v-model="versionsFormData.fileMd5" placeholder="请输入文件MD5" />
        </el-form-item>
        <el-form-item prop="minVersion" label="最低版本">
          <el-input v-model="versionsFormData.minVersion" placeholder="如：1.5.0" />
        </el-form-item>
        <el-form-item prop="forceUpdate" label="强制更新">
          <el-switch v-model="versionsFormData.forceUpdate" active-text="是" inactive-text="否" />
        </el-form-item>
        <el-form-item v-if="versionsFormData.id !== undefined" prop="status" label="状态">
          <el-switch v-model="versionsFormData.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="versionsDialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleCreateOrUpdateVersion">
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
