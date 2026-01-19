<script setup>
import { getSoftwareListApi } from "@@/apis/software"
import { CirclePlus, RefreshRight } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { cloneDeep } from "lodash-es"
import { addIpBlacklistApi, getIpBlacklistApi, removeIpBlacklistApi } from "../apis"

defineOptions({
  name: "BlacklistIp"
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
  getIpBlacklistData()
})

// IP 黑名单
const ipBlacklistData = ref([])
const ipDialogVisible = ref(false)
const ipFormRef = useTemplateRef("ipFormRef")
const DEFAULT_IP_FORM = {
  ip: "",
  reason: ""
}
const ipFormData = ref(cloneDeep(DEFAULT_IP_FORM))
const ipFormRules = {
  ip: [{ required: true, trigger: "blur", message: "请输入 IP 地址" }],
  reason: [{ required: true, trigger: "blur", message: "请输入原因" }]
}

async function getIpBlacklistData() {
  if (!selectedSoftwareId.value) return
  loading.value = true
  try {
    const res = await getIpBlacklistApi({
      softwareId: selectedSoftwareId.value,
      type: "ip"
    })
    ipBlacklistData.value = res.data.items || []
  } catch {
    ipBlacklistData.value = []
  } finally {
    loading.value = false
  }
}

function handleAddIpBlacklist() {
  ipFormRef.value?.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      await addIpBlacklistApi({
        ...ipFormData.value,
        softwareId: selectedSoftwareId.value
      })
      ElMessage.success("添加成功")
      ipDialogVisible.value = false
      getIpBlacklistData()
    } finally {
      loading.value = false
    }
  })
}

function handleRemoveIpBlacklist(row) {
  ElMessageBox.confirm(`确认移除 IP 黑名单：${row.ip}？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    await removeIpBlacklistApi(row.id)
    ElMessage.success("移除成功")
    getIpBlacklistData()
  })
}

function resetIpForm() {
  ipFormRef.value?.clearValidate()
  ipFormData.value = cloneDeep(DEFAULT_IP_FORM)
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
        <el-button type="primary" :icon="CirclePlus" @click="ipDialogVisible = true">
          添加 IP 黑名单
        </el-button>
        <el-tooltip content="刷新">
          <el-button type="primary" :icon="RefreshRight" circle @click="getIpBlacklistData" />
        </el-tooltip>
      </div>
      <div class="table-wrapper">
        <el-table :data="ipBlacklistData">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="ip" label="IP 地址" align="center" width="200" />
          <el-table-column prop="reason" label="原因" align="center" min-width="200" show-overflow-tooltip />
          <el-table-column prop="createdAt" label="添加时间" align="center" width="180" />
          <el-table-column fixed="right" label="操作" width="100" align="center">
            <template #default="scope">
              <el-button type="danger" text bg size="small" @click="handleRemoveIpBlacklist(scope.row)">
                移除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 添加 IP 黑名单对话框 -->
    <el-dialog
      v-model="ipDialogVisible"
      title="添加 IP 黑名单"
      width="500px"
      @closed="resetIpForm"
    >
      <el-form ref="ipFormRef" :model="ipFormData" :rules="ipFormRules" label-width="100px">
        <el-form-item prop="ip" label="IP 地址">
          <el-input v-model="ipFormData.ip" placeholder="请输入 IP 地址，如：192.168.1.100" />
        </el-form-item>
        <el-form-item prop="reason" label="原因">
          <el-input
            v-model="ipFormData.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入添加到黑名单的原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ipDialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleAddIpBlacklist">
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
