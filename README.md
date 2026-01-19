<div align="center">
  <img alt="logo" width="120" height="120" src="./src/common/assets/images/layouts/logo.png">
  <h1>软件授权管理系统</h1>
  <p>基于 Vue 3 的现代化软件授权与许可证管理平台</p>
</div>

## 📖 简介

这是一个功能完善的软件授权管理系统，专为软件开发者和企业提供完整的授权码管理、设备监控、云端配置等功能。系统采用前后端分离架构，前端基于 Vue 3 生态构建，提供直观易用的管理界面。

> **后端项目**：[license_system](https://github.com/linguo2625469/license_system) - 基于 Node.js + Express 构建的后端 API 服务
>
> 本项目基于 [V3 Admin Vite](https://github.com/un-pany/v3-admin-vite) 框架开发，感谢原作者的优秀工作。

## ✨ 核心功能

### 🔐 授权管理

- **授权码管理**：支持时长卡和点卡两种授权模式
- **批量生成**：快速批量生成授权码
- **灵活配置**：自定义有效期、点数、设备限制等参数
- **设备绑定**：支持单设备/多设备授权，设备强制解绑
- **时间调整**：灵活调整授权开始时间和过期时间

### 💻 软件管理

- **多软件支持**：管理多个软件产品的授权
- **AppKey 管理**：每个软件独立的 AppKey 和密钥对
- **状态控制**：启用/禁用软件授权功能

### 📊 在线监控

- **实时在线状态**：查看当前在线设备列表
- **自动刷新**：每 30 秒自动更新在线状态
- **强制下线**：远程强制设备下线
- **在线时长统计**：显示设备在线时长

### ☁️ 云端配置

- **远程变量**：动态配置软件运行参数
- **远程开关**：远程控制功能开关
- **公告管理**：发布软件公告和通知
- **版本管理**：管理软件版本更新信息

### 🛡️ 安全防护

- **设备黑名单**：封禁特定设备
- **IP 黑名单**：封禁特定 IP 地址
- **日志审计**：完整的授权日志和扣点日志

### ⚙️ 系统配置

- **动态配置**：支持运行时动态修改系统配置
- **分类管理**：配置项按类别组织（认证、安全、速率限制等）
- **多种类型**：支持字符串、数字、布尔值、对象等类型

## 🚀 快速开始

### 前置准备

本项目需要配合后端服务使用：

1. **后端服务**：请先部署后端项目 [license_system](https://github.com/linguo2625469/license_system)
2. **环境配置**：修改 `.env.development` 文件中的 `VITE_BASE_URL` 为后端服务地址

### 环境要求

- Node.js 20.19+ 或 22.12+
- pnpm 10+
- 推荐使用 Visual Studio Code 或 Cursor

### 安装依赖

```bash
# 克隆项目
git clone https://github.com/linguo2625469/license_system_admin

# 进入项目目录
cd license_system_admin

# 安装依赖
pnpm i
```

### 开发调试

```bash
# 启动开发服务器（默认端口 1024）
pnpm dev
```

### 构建部署

```bash
# 构建预发布环境
pnpm build:staging

# 构建生产环境
pnpm build

# 本地预览构建结果
pnpm preview
```

### 代码质量

```bash
# 代码校验与格式化
pnpm lint

# 运行单元测试
pnpm test
```

## 🛠️ 技术栈

### 前端技术

#### 核心框架

- **Vue 3.5+** - 渐进式 JavaScript 框架，使用 Composition API
- **Vite 7+** - 下一代前端构建工具
- **Vue Router 4.5+** - 官方路由管理器
- **Pinia 3** - 新一代状态管理库

#### UI 组件

- **Element Plus 2.10+** - 基于 Vue 3 的组件库
- **Vxe Table 4.6+** - 强大的表格组件
- **UnoCSS** - 即时按需的原子化 CSS 引擎

#### 工具库

- **Axios 1.10+** - HTTP 客户端
- **dayjs** - 轻量级日期处理库
- **lodash-es** - 现代化工具函数库
- **js-cookie** - 简单的 Cookie 操作库

#### 开发工具

- **ESLint 9** - 代码质量检查
- **Vitest 3** - 单元测试框架
- **Sass** - CSS 预处理器

### 后端技术

后端项目采用 Node.js + Express 构建，详见 [license_system](https://github.com/linguo2625469/license_system)

## 📁 项目结构

```
src/
├── common/              # 通用模块
│   ├── apis/           # 通用 API
│   ├── assets/         # 静态资源
│   ├── components/     # 通用组件
│   ├── composables/    # 组合式函数
│   ├── constants/      # 常量定义
│   └── utils/          # 工具函数
├── pages/              # 页面模块
│   ├── software/       # 软件管理
│   ├── licenses/       # 授权码管理
│   ├── online/         # 在线状态
│   ├── cloud/          # 云端配置
│   │   ├── vars/       # 远程变量
│   │   ├── switches/   # 远程开关
│   │   ├── announcements/ # 公告管理
│   │   └── versions/   # 版本管理
│   ├── blacklist/      # 黑名单管理
│   │   ├── device/     # 设备黑名单
│   │   └── ip/         # IP 黑名单
│   ├── logs/           # 日志管理
│   │   ├── auth/       # 授权日志
│   │   └── points/     # 扣点日志
│   └── config/         # 系统配置
├── http/               # HTTP 配置
├── layouts/            # 布局组件
├── pinia/              # 状态管理
├── plugins/            # 插件
└── router/             # 路由配置
```

## 🎨 特性

- ✅ **现代化技术栈**：基于 Vue 3 + Vite 构建
- ✅ **TypeScript 友好**：完整的类型支持
- ✅ **响应式设计**：适配桌面端和移动端
- ✅ **多主题支持**：普通、黑暗、深蓝三种主题
- ✅ **多布局模式**：左侧、顶部、混合三种布局
- ✅ **权限管理**：页面级和按钮级权限控制
- ✅ **代码规范**：统一的代码风格和提交规范
- ✅ **开箱即用**：完善的开发配置和工具链

## 📝 代码提交规范

- `feat` - 新功能
- `fix` - 修复错误
- `perf` - 性能优化
- `refactor` - 重构代码
- `docs` - 文档和注释
- `test` - 单元测试
- `chore` - 构建配置、依赖更新等

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 开源协议

本项目基于 [MIT](./LICENSE) 协议开源。

## 🙏 致谢

- 感谢 [V3 Admin Vite](https://github.com/un-pany/v3-admin-vite) 提供的优秀基础框架
- 后端项目：[license_system](https://github.com/linguo2625469/license_system)
- 感谢所有开源项目的贡献者
