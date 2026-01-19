<script setup>
import { getSoftwareListApi } from "@@/apis/software"
import { CirclePlus, RefreshRight } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { cloneDeep } from "lodash-es"
import { createSwitchApi, deleteSwitchApi, getSwitchesListApi, updateSwitchApi } from "../apis"

defineOptions({
  name: "CloudSwitches"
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
  getSwitchesData()
})

// 远程开关
const switchesData = ref([])
const switchesDialogVisible = ref(false)
const switchesFormRef = useTemplateRef("switchesFormRef")
const DEFAULT_SWITCH_FORM = {
  id: undefined,
  switchName: "",
  switchKey: "",
  switchValue: true,
  description: ""
}
const switchesFormData = ref(cloneDeep(DEFAULT_SWITCH_FORM))
const switchesFormRules = {
  switchName: [{ required: true, trigger: "blur", message: "请输入开关名称" }],
  switchKey: [{ required: true, trigger: "blur", message: "请输入开关键名" }]
}

async function getSwitchesData() {
  if (!selectedSoftwareId.value) return
  loading.value = true
  try {
    const res = await getSwitchesListApi({ softwareId: selectedSoftwareId.value })
    switchesData.value = res.data.items
  } catch {
    switchesData.value = []
  } finally {
    loading.value = false
  }
}

function handleCreateOrUpdateSwitch() {
  switchesFormRef.value?.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const data = { ...switchesFormData.value, softwareId: selectedSoftwareId.value }
      const api = switchesFormData.value.id === undefined ? createSwitchApi : d => updateSwitchApi(switchesFormData.value.id, d)
      await api(data)
      ElMessage.success("操作成功")
      switchesDialogVisible.value = false
      getSwitchesData()
    } finally {
      loading.value = false
    }
  })
}

function handleUpdateSwitch(row) {
  switchesDialogVisible.value = true
  switchesFormData.value = cloneDeep(row)
}

function handleDeleteSwitch(row) {
  ElMessageBox.confirm(`确认删除开关：${row.switchName}？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    await deleteSwitchApi(row.id)
    ElMessage.success("删除成功")
    getSwitchesData()
  })
}

function resetSwitchForm() {
  switchesFormRef.value?.clearValidate()
  switchesFormData.value = cloneDeep(DEFAULT_SWITCH_FORM)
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
        <el-button type="primary" :icon="CirclePlus" @click="switchesDialogVisible = true">
          新增开关
        </el-button>
        <el-tooltip content="刷新">
          <el-button type="primary" :icon="RefreshRight" circle @click="getSwitchesData" />
        </el-tooltip>
      </div>
      <div class="table-wrapper">
        <el-table :data="switchesData">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="switchName" label="开关名称" align="center" min-width="150" />
          <el-table-column prop="switchKey" label="开关键名" align="center" min-width="150" />
          <el-table-column prop="switchValue" label="开关值" align="center" width="100">
            <template #default="scope">
              <el-tag v-if="scope.row.switchValue" type="success">
                开启
              </el-tag>
              <el-tag v-else type="info">
                关闭
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" align="center" min-width="150" show-overflow-tooltip />
          <el-table-column fixed="right" label="操作" width="150" align="center">
            <template #default="scope">
              <el-button type="primary" text bg size="small" @click="handleUpdateSwitch(scope.row)">
                修改
              </el-button>
              <el-button type="danger" text bg size="small" @click="handleDeleteSwitch(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 远程开关对话框 -->
    <el-dialog
      v-model="switchesDialogVisible"
      :title="switchesFormData.id === undefined ? '新增开关' : '修改开关'"
      width="500px"
      @closed="resetSwitchForm"
    >
      <el-form ref="switchesFormRef" :model="switchesFormData" :rules="switchesFormRules" label-width="100px">
        <el-form-item prop="switchName" label="开关名称">
          <el-input v-model="switchesFormData.switchName" placeholder="请输入开关名称" />
        </el-form-item>
        <el-form-item prop="switchKey" label="开关键名">
          <el-input v-model="switchesFormData.switchKey" placeholder="请输入开关键名" />
        </el-form-item>
        <el-form-item prop="switchValue" label="开关值">
          <el-switch v-model="switchesFormData.switchValue" active-text="开启" inactive-text="关闭" />
        </el-form-item>
        <el-form-item prop="description" label="描述">
          <el-input v-model="switchesFormData.description" placeholder="请输入描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="switchesDialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleCreateOrUpdateSwitch">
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
