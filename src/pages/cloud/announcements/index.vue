<script setup>
import { getSoftwareListApi } from "@@/apis/software"
import { CirclePlus, RefreshRight } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { cloneDeep } from "lodash-es"
import { createAnnouncementApi, deleteAnnouncementApi, getAnnouncementsListApi, updateAnnouncementApi } from "../apis"

defineOptions({
  name: "CloudAnnouncements"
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
  getAnnouncementsData()
})

// 公告管理
const announcementsData = ref([])
const announcementsDialogVisible = ref(false)
const announcementsFormRef = useTemplateRef("announcementsFormRef")
const DEFAULT_ANNOUNCEMENT_FORM = {
  id: undefined,
  title: "",
  content: "",
  type: "info",
  isPopup: false,
  showOnce: false,
  startTime: null,
  endTime: null,
  status: true
}
const announcementsFormData = ref(cloneDeep(DEFAULT_ANNOUNCEMENT_FORM))
const announcementsFormRules = {
  title: [{ required: true, trigger: "blur", message: "请输入公告标题" }],
  content: [{ required: true, trigger: "blur", message: "请输入公告内容" }],
  type: [{ required: true, trigger: "change", message: "请选择公告类型" }]
}

async function getAnnouncementsData() {
  if (!selectedSoftwareId.value) return
  loading.value = true
  try {
    const res = await getAnnouncementsListApi({ softwareId: selectedSoftwareId.value })
    announcementsData.value = res.data.items
  } catch {
    announcementsData.value = []
  } finally {
    loading.value = false
  }
}

function handleCreateOrUpdateAnnouncement() {
  announcementsFormRef.value?.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const data = { ...announcementsFormData.value, softwareId: selectedSoftwareId.value }
      const api = announcementsFormData.value.id === undefined ? createAnnouncementApi : d => updateAnnouncementApi(announcementsFormData.value.id, d)
      await api(data)
      ElMessage.success("操作成功")
      announcementsDialogVisible.value = false
      getAnnouncementsData()
    } finally {
      loading.value = false
    }
  })
}

function handleUpdateAnnouncement(row) {
  announcementsDialogVisible.value = true
  announcementsFormData.value = cloneDeep(row)
}

function handleDeleteAnnouncement(row) {
  ElMessageBox.confirm(`确认删除公告：${row.title}？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    await deleteAnnouncementApi(row.id)
    ElMessage.success("删除成功")
    getAnnouncementsData()
  })
}

function resetAnnouncementForm() {
  announcementsFormRef.value?.clearValidate()
  announcementsFormData.value = cloneDeep(DEFAULT_ANNOUNCEMENT_FORM)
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
        <el-button type="primary" :icon="CirclePlus" @click="announcementsDialogVisible = true">
          新增公告
        </el-button>
        <el-tooltip content="刷新">
          <el-button type="primary" :icon="RefreshRight" circle @click="getAnnouncementsData" />
        </el-tooltip>
      </div>
      <div class="table-wrapper">
        <el-table :data="announcementsData">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="title" label="标题" align="center" min-width="150" />
          <el-table-column prop="type" label="类型" align="center" width="100">
            <template #default="scope">
              <el-tag v-if="scope.row.type === 'info'" type="info">
                信息
              </el-tag>
              <el-tag v-else-if="scope.row.type === 'warning'" type="warning">
                警告
              </el-tag>
              <el-tag v-else-if="scope.row.type === 'error'" type="danger">
                错误
              </el-tag>
              <el-tag v-else type="success">
                成功
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="isPopup" label="弹窗" align="center" width="80">
            <template #default="scope">
              <el-tag v-if="scope.row.isPopup" type="success" size="small">
                是
              </el-tag>
              <el-tag v-else type="info" size="small">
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
          <el-table-column prop="startTime" label="开始时间" align="center" width="180" />
          <el-table-column prop="endTime" label="结束时间" align="center" width="180" />
          <el-table-column fixed="right" label="操作" width="150" align="center">
            <template #default="scope">
              <el-button type="primary" text bg size="small" @click="handleUpdateAnnouncement(scope.row)">
                修改
              </el-button>
              <el-button type="danger" text bg size="small" @click="handleDeleteAnnouncement(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 公告对话框 -->
    <el-dialog
      v-model="announcementsDialogVisible"
      :title="announcementsFormData.id === undefined ? '新增公告' : '修改公告'"
      width="600px"
      @closed="resetAnnouncementForm"
    >
      <el-form ref="announcementsFormRef" :model="announcementsFormData" :rules="announcementsFormRules" label-width="100px">
        <el-form-item prop="title" label="公告标题">
          <el-input v-model="announcementsFormData.title" placeholder="请输入公告标题" />
        </el-form-item>
        <el-form-item prop="content" label="公告内容">
          <el-input
            v-model="announcementsFormData.content"
            type="textarea"
            :rows="4"
            placeholder="请输入公告内容"
          />
        </el-form-item>
        <el-form-item prop="type" label="公告类型">
          <el-select v-model="announcementsFormData.type" placeholder="请选择公告类型" style="width: 100%">
            <el-option label="信息" value="info" />
            <el-option label="成功" value="success" />
            <el-option label="警告" value="warning" />
            <el-option label="错误" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item prop="isPopup" label="弹窗显示">
          <el-switch v-model="announcementsFormData.isPopup" active-text="是" inactive-text="否" />
        </el-form-item>
        <el-form-item prop="showOnce" label="仅显示一次">
          <el-switch v-model="announcementsFormData.showOnce" active-text="是" inactive-text="否" />
        </el-form-item>
        <el-form-item prop="startTime" label="开始时间">
          <el-date-picker
            v-model="announcementsFormData.startTime"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item prop="endTime" label="结束时间">
          <el-date-picker
            v-model="announcementsFormData.endTime"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item v-if="announcementsFormData.id !== undefined" prop="status" label="状态">
          <el-switch v-model="announcementsFormData.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="announcementsDialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleCreateOrUpdateAnnouncement">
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
