<script setup>
import { getSoftwareListApi } from "@@/apis/software"
import { CirclePlus, RefreshRight } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { cloneDeep } from "lodash-es"
import { createVarApi, deleteVarApi, getVarsListApi, updateVarApi } from "../apis"

defineOptions({
  name: "CloudVars"
})

const loading = ref(false)

// 软件列表
const softwareList = ref([])
const selectedSoftwareId = ref(null)

// 获取软件列表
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

// 监听软件切换
watch(selectedSoftwareId, () => {
  getVarsData()
})

// 远程变量
const varsData = ref([])
const varsDialogVisible = ref(false)
const varsFormRef = useTemplateRef("varsFormRef")
const DEFAULT_VAR_FORM = {
  id: undefined,
  varName: "",
  varValue: "",
  varType: "string",
  description: "",
  status: true
}
const varsFormData = ref(cloneDeep(DEFAULT_VAR_FORM))
const varsFormRules = {
  varName: [{ required: true, trigger: "blur", message: "请输入变量名" }],
  varValue: [{ required: true, trigger: "blur", message: "请输入变量值" }],
  varType: [{ required: true, trigger: "change", message: "请选择变量类型" }]
}

async function getVarsData() {
  if (!selectedSoftwareId.value) return
  loading.value = true
  try {
    const res = await getVarsListApi({ softwareId: selectedSoftwareId.value })
    varsData.value = res.data.items
  } catch {
    varsData.value = []
  } finally {
    loading.value = false
  }
}

function handleCreateOrUpdateVar() {
  varsFormRef.value?.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const data = { ...varsFormData.value, softwareId: selectedSoftwareId.value }
      const api = varsFormData.value.id === undefined ? createVarApi : d => updateVarApi(varsFormData.value.id, d)
      await api(data)
      ElMessage.success("操作成功")
      varsDialogVisible.value = false
      getVarsData()
    } finally {
      loading.value = false
    }
  })
}

function handleUpdateVar(row) {
  varsDialogVisible.value = true
  varsFormData.value = cloneDeep(row)
}

function handleDeleteVar(row) {
  ElMessageBox.confirm(`确认删除变量：${row.varName}？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    await deleteVarApi(row.id)
    ElMessage.success("删除成功")
    getVarsData()
  })
}

function resetVarForm() {
  varsFormRef.value?.clearValidate()
  varsFormData.value = cloneDeep(DEFAULT_VAR_FORM)
}

// 初始化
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
        <el-button type="primary" :icon="CirclePlus" @click="varsDialogVisible = true">
          新增变量
        </el-button>
        <el-tooltip content="刷新">
          <el-button type="primary" :icon="RefreshRight" circle @click="getVarsData" />
        </el-tooltip>
      </div>
      <div class="table-wrapper">
        <el-table :data="varsData">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="varName" label="变量名" align="center" min-width="150" />
          <el-table-column prop="varValue" label="变量值" align="center" min-width="200" show-overflow-tooltip />
          <el-table-column prop="varType" label="类型" align="center" width="100">
            <template #default="scope">
              <el-tag>
                {{ scope.row.varType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" align="center" min-width="150" show-overflow-tooltip />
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
          <el-table-column fixed="right" label="操作" width="150" align="center">
            <template #default="scope">
              <el-button type="primary" text bg size="small" @click="handleUpdateVar(scope.row)">
                修改
              </el-button>
              <el-button type="danger" text bg size="small" @click="handleDeleteVar(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 远程变量对话框 -->
    <el-dialog
      v-model="varsDialogVisible"
      :title="varsFormData.id === undefined ? '新增变量' : '修改变量'"
      width="500px"
      @closed="resetVarForm"
    >
      <el-form ref="varsFormRef" :model="varsFormData" :rules="varsFormRules" label-width="100px">
        <el-form-item prop="varName" label="变量名">
          <el-input v-model="varsFormData.varName" placeholder="请输入变量名" />
        </el-form-item>
        <el-form-item prop="varType" label="变量类型">
          <el-select v-model="varsFormData.varType" placeholder="请选择变量类型" style="width: 100%">
            <el-option label="字符串" value="string" />
            <el-option label="数字" value="number" />
            <el-option label="布尔值" value="boolean" />
            <el-option label="JSON" value="json" />
          </el-select>
        </el-form-item>
        <el-form-item prop="varValue" label="变量值">
          <el-input
            v-model="varsFormData.varValue"
            type="textarea"
            :rows="3"
            placeholder="请输入变量值"
          />
        </el-form-item>
        <el-form-item prop="description" label="描述">
          <el-input v-model="varsFormData.description" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item v-if="varsFormData.id !== undefined" prop="status" label="状态">
          <el-switch v-model="varsFormData.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="varsDialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleCreateOrUpdateVar">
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
