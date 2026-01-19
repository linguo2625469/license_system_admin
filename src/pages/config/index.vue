<script setup>
import { CirclePlus, RefreshRight } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { cloneDeep } from "lodash-es"
import { getConfigApi, updateConfigApi } from "./apis"

defineOptions({
  name: "Config"
})

const loading = ref(false)

// 配置列表
const configList = ref([])

// 分类筛选
const selectedCategory = ref("")
const categoryOptions = ref([])

// 对话框
const dialogVisible = ref(false)
const formRef = useTemplateRef("formRef")
const DEFAULT_FORM = {
  key: "",
  value: "",
  type: "string",
  description: "",
  category: "system"
}
const formData = ref(cloneDeep(DEFAULT_FORM))
const formRules = {
  key: [{ required: true, trigger: "blur", message: "请输入配置键名" }],
  value: [{ required: true, trigger: "blur", message: "请输入配置值" }],
  type: [{ required: true, trigger: "change", message: "请选择值类型" }],
  category: [{ required: true, trigger: "change", message: "请选择分类" }]
}

async function getConfig() {
  loading.value = true
  try {
    const res = await getConfigApi()
    // 将对象转换为数组格式
    configList.value = Object.entries(res.data).map(([key, config]) => ({
      key,
      value: config.value,
      type: config.type,
      description: config.description,
      category: config.category,
      source: config.source
    }))

    // 提取所有分类
    const categories = [...new Set(configList.value.map(item => item.category))]
    categoryOptions.value = categories.map(cat => ({
      label: getCategoryLabel(cat),
      value: cat
    }))
  } catch {
    ElMessage.error("获取配置失败")
    configList.value = []
  } finally {
    loading.value = false
  }
}

// 获取分类标签
function getCategoryLabel(category) {
  const labels = {
    heartbeat: "心跳配置",
    auth: "认证配置",
    rateLimit: "速率限制",
    security: "安全配置",
    system: "系统配置"
  }
  return labels[category] || category
}

// 获取来源标签
function getSourceLabel(source) {
  const labels = {
    environment: "环境变量",
    database: "数据库",
    default: "默认值"
  }
  return labels[source] || source
}

// 获取来源标签类型
function getSourceType(source) {
  const types = {
    environment: "success",
    database: "primary",
    default: "info"
  }
  return types[source] || "info"
}

// 筛选后的配置列表
const filteredConfigList = computed(() => {
  if (!selectedCategory.value) return configList.value
  return configList.value.filter(item => item.category === selectedCategory.value)
})

function handleAdd() {
  dialogVisible.value = true
  formData.value = cloneDeep(DEFAULT_FORM)
}

function handleEdit(row) {
  dialogVisible.value = true
  formData.value = {
    key: row.key,
    value: formatValueForEdit(row.value, row.type),
    type: row.type,
    description: row.description,
    category: row.category,
    isEdit: true
  }
}

// 格式化值用于编辑
function formatValueForEdit(value, type) {
  if (type === "boolean") return String(value)
  if (type === "number") return String(value)
  if (type === "object") return JSON.stringify(value, null, 2)
  return String(value)
}

function handleSave() {
  formRef.value?.validate(async (valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true
    try {
      // 构建更新数据，适配后端格式 { configs: { key: value } }
      const configs = {
        [formData.value.key]: parseValueByType(formData.value.value, formData.value.type)
      }

      await updateConfigApi({ configs })
      ElMessage.success("保存成功")
      dialogVisible.value = false
      getConfig()
    } finally {
      loading.value = false
    }
  })
}

function handleDelete(row) {
  ElMessageBox.confirm(`确认删除配置项：${row.key}？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    loading.value = true
    try {
      // 删除配置项，适配后端格式 { configs: { key: null } }
      await updateConfigApi({ configs: { [row.key]: null } })
      ElMessage.success("删除成功")
      getConfig()
    } finally {
      loading.value = false
    }
  })
}

function resetForm() {
  formRef.value?.clearValidate()
  formData.value = cloneDeep(DEFAULT_FORM)
}

// 根据类型解析值
function parseValueByType(value, type) {
  if (type === "number") return Number(value)
  if (type === "boolean") return value === "true" || value === true
  if (type === "object") return JSON.parse(value)
  return String(value)
}

// 格式化显示值
function formatDisplayValue(value, type) {
  if (type === "object") return JSON.stringify(value)
  if (type === "boolean") return value ? "是" : "否"
  return String(value)
}

onMounted(() => {
  getConfig()
})
</script>

<template>
  <div class="app-container">
    <el-card v-loading="loading" shadow="never" class="filter-card">
      <el-form :inline="true">
        <el-form-item label="配置分类">
          <el-select v-model="selectedCategory" placeholder="全部分类" clearable style="width: 200px">
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card v-loading="loading" shadow="never">
      <div class="toolbar-wrapper">
        <el-button type="primary" :icon="CirclePlus" @click="handleAdd">
          新增配置
        </el-button>
        <el-tooltip content="刷新配置">
          <el-button type="primary" :icon="RefreshRight" circle @click="getConfig" />
        </el-tooltip>
      </div>

      <div class="table-wrapper">
        <el-table :data="filteredConfigList">
          <el-table-column prop="key" label="配置键名" align="center" min-width="180" />
          <el-table-column label="配置值" align="center" min-width="150">
            <template #default="scope">
              <span>{{ formatDisplayValue(scope.row.value, scope.row.type) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="值类型" align="center" width="100">
            <template #default="scope">
              <el-tag size="small">
                {{ scope.row.type }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="说明" align="center" min-width="200" show-overflow-tooltip />
          <el-table-column prop="category" label="分类" align="center" width="120">
            <template #default="scope">
              <el-tag type="primary" size="small">
                {{ getCategoryLabel(scope.row.category) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="source" label="来源" align="center" width="100">
            <template #default="scope">
              <el-tag :type="getSourceType(scope.row.source)" size="small">
                {{ getSourceLabel(scope.row.source) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column fixed="right" label="操作" width="150" align="center">
            <template #default="scope">
              <el-button type="primary" text bg size="small" @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-button
                type="danger"
                text
                bg
                size="small"
                :disabled="scope.row.source === 'environment'"
                @click="handleDelete(scope.row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 新增/编辑配置对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="formData.isEdit ? '编辑配置' : '新增配置'"
      width="600px"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item prop="key" label="配置键名">
          <el-input
            v-model="formData.key"
            placeholder="如：heartbeatTimeout"
            :disabled="formData.isEdit"
          />
        </el-form-item>
        <el-form-item prop="type" label="值类型">
          <el-select v-model="formData.type" placeholder="请选择值类型" style="width: 100%">
            <el-option label="字符串 (string)" value="string" />
            <el-option label="数字 (number)" value="number" />
            <el-option label="布尔值 (boolean)" value="boolean" />
            <el-option label="对象 (object)" value="object" />
          </el-select>
        </el-form-item>
        <el-form-item prop="value" label="配置值">
          <el-input
            v-if="formData.type === 'string'"
            v-model="formData.value"
            placeholder="请输入字符串值"
          />
          <el-input-number
            v-else-if="formData.type === 'number'"
            v-model="formData.value"
            style="width: 100%"
          />
          <el-switch
            v-else-if="formData.type === 'boolean'"
            v-model="formData.value"
            active-text="是"
            inactive-text="否"
          />
          <el-input
            v-else-if="formData.type === 'object'"
            v-model="formData.value"
            type="textarea"
            :rows="5"
            placeholder='请输入 JSON 格式，如：{"key": "value"}'
          />
        </el-form-item>
        <el-form-item prop="category" label="分类">
          <el-select v-model="formData.category" placeholder="请选择分类" style="width: 100%">
            <el-option label="心跳配置" value="heartbeat" />
            <el-option label="认证配置" value="auth" />
            <el-option label="速率限制" value="rateLimit" />
            <el-option label="安全配置" value="security" />
            <el-option label="系统配置" value="system" />
          </el-select>
        </el-form-item>
        <el-form-item prop="description" label="说明">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="2"
            placeholder="请输入配置项说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleSave">
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.filter-card {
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
