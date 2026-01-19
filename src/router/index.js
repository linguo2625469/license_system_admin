import { createRouter } from "vue-router"
import { routerConfig } from "@/router/config"
import { registerNavigationGuard } from "@/router/guard"
import { flatMultiLevelRoutes } from "./helper"

const Layouts = () => import("@/layouts/index.vue")

/**
 * @name 常驻路由
 * @description 除了 redirect/403/404/login 等隐藏页面，其他页面建议设置唯一的 Name 属性
 */
export const constantRoutes = [
  {
    path: "/redirect",
    component: Layouts,
    meta: {
      hidden: true
    },
    children: [
      {
        path: ":path(.*)",
        component: () => import("@/pages/redirect/index.vue")
      }
    ]
  },
  {
    path: "/403",
    component: () => import("@/pages/error/403.vue"),
    meta: {
      hidden: true
    }
  },
  {
    path: "/404",
    component: () => import("@/pages/error/404.vue"),
    meta: {
      hidden: true
    },
    alias: "/:pathMatch(.*)*"
  },
  {
    path: "/login",
    component: () => import("@/pages/login/index.vue"),
    meta: {
      hidden: true
    }
  },
  {
    path: "/",
    component: Layouts,
    redirect: "/dashboard",
    children: [
      {
        path: "dashboard",
        component: () => import("@/pages/dashboard/index.vue"),
        name: "Dashboard",
        meta: {
          title: "首页",
          svgIcon: "dashboard",
          affix: true
        }
      }
    ]
  },
  {
    path: "/software",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/software/index.vue"),
        name: "Software",
        meta: {
          title: "软件管理",
          elIcon: "Box",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/licenses",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/licenses/index.vue"),
        name: "Licenses",
        meta: {
          title: "授权码管理",
          elIcon: "Ticket",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/online",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/online/index.vue"),
        name: "Online",
        meta: {
          title: "在线状态",
          elIcon: "Monitor",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/cloud",
    component: Layouts,
    redirect: "/cloud/vars",
    name: "Cloud",
    meta: {
      title: "云控管理",
      elIcon: "Operation",
      alwaysShow: true
    },
    children: [
      {
        path: "vars",
        component: () => import("@/pages/cloud/vars/index.vue"),
        name: "CloudVars",
        meta: {
          title: "远程变量",
          keepAlive: true
        }
      },
      {
        path: "switches",
        component: () => import("@/pages/cloud/switches/index.vue"),
        name: "CloudSwitches",
        meta: {
          title: "远程开关",
          keepAlive: true
        }
      },
      {
        path: "announcements",
        component: () => import("@/pages/cloud/announcements/index.vue"),
        name: "CloudAnnouncements",
        meta: {
          title: "公告管理",
          keepAlive: true
        }
      },
      {
        path: "versions",
        component: () => import("@/pages/cloud/versions/index.vue"),
        name: "CloudVersions",
        meta: {
          title: "版本管理",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/blacklist",
    component: Layouts,
    redirect: "/blacklist/device",
    name: "Blacklist",
    meta: {
      title: "黑名单管理",
      elIcon: "CircleClose",
      alwaysShow: true
    },
    children: [
      {
        path: "device",
        component: () => import("@/pages/blacklist/device/index.vue"),
        name: "BlacklistDevice",
        meta: {
          title: "设备黑名单",
          keepAlive: true
        }
      },
      {
        path: "ip",
        component: () => import("@/pages/blacklist/ip/index.vue"),
        name: "BlacklistIp",
        meta: {
          title: "IP 黑名单",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/logs",
    component: Layouts,
    redirect: "/logs/auth",
    name: "Logs",
    meta: {
      title: "日志管理",
      elIcon: "Document",
      alwaysShow: true
    },
    children: [
      {
        path: "auth",
        component: () => import("@/pages/logs/auth/index.vue"),
        name: "LogsAuth",
        meta: {
          title: "授权日志",
          keepAlive: true
        }
      },
      {
        path: "points",
        component: () => import("@/pages/logs/points/index.vue"),
        name: "LogsPoints",
        meta: {
          title: "扣点日志",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/config",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/config/index.vue"),
        name: "Config",
        meta: {
          title: "系统配置",
          elIcon: "Setting",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/demo",
    component: Layouts,
    redirect: "/demo/unocss",
    name: "Demo",
    meta: {
      title: "示例集合",
      elIcon: "DataBoard"
    },
    children: [
      {
        path: "unocss",
        component: () => import("@/pages/demo/unocss/index.vue"),
        name: "UnoCSS",
        meta: {
          title: "UnoCSS"
        }
      },
      {
        path: "element-plus",
        component: () => import("@/pages/demo/element-plus/index.vue"),
        name: "ElementPlus",
        meta: {
          title: "Element Plus",
          keepAlive: true
        }
      },
      {
        path: "vxe-table",
        component: () => import("@/pages/demo/vxe-table/index.vue"),
        name: "VxeTable",
        meta: {
          title: "Vxe Table",
          keepAlive: true
        }
      },
      {
        path: "level2",
        component: () => import("@/pages/demo/level2/index.vue"),
        redirect: "/demo/level2/level3",
        name: "Level2",
        meta: {
          title: "二级路由",
          alwaysShow: true
        },
        children: [
          {
            path: "level3",
            component: () => import("@/pages/demo/level2/level3/index.vue"),
            name: "Level3",
            meta: {
              title: "三级路由",
              keepAlive: true
            }
          }
        ]
      },
      {
        path: "composable-demo",
        redirect: "/demo/composable-demo/use-fetch-select",
        name: "ComposableDemo",
        meta: {
          title: "组合式函数"
        },
        children: [
          {
            path: "use-fetch-select",
            component: () => import("@/pages/demo/composable-demo/use-fetch-select.vue"),
            name: "UseFetchSelect",
            meta: {
              title: "useFetchSelect"
            }
          },
          {
            path: "use-fullscreen-loading",
            component: () => import("@/pages/demo/composable-demo/use-fullscreen-loading.vue"),
            name: "UseFullscreenLoading",
            meta: {
              title: "useFullscreenLoading"
            }
          },
          {
            path: "use-watermark",
            component: () => import("@/pages/demo/composable-demo/use-watermark.vue"),
            name: "UseWatermark",
            meta: {
              title: "useWatermark"
            }
          }
        ]
      }
    ]
  },
  {
    path: "/link",
    meta: {
      title: "文档链接",
      elIcon: "Link"
    },
    children: [
      {
        path: "https://juejin.cn/post/7445151895121543209",
        component: () => {},
        name: "Link1",
        meta: {
          title: "中文文档"
        }
      },
      {
        path: "https://juejin.cn/column/7207659644487139387",
        component: () => {},
        name: "Link2",
        meta: {
          title: "新手教程"
        }
      }
    ]
  }
]

/**
 * @name 动态路由
 * @description 用来放置有权限 (Roles 属性) 的路由
 * @description 必须带有唯一的 Name 属性
 */
export const dynamicRoutes = [
  {
    path: "/permission",
    component: Layouts,
    redirect: "/permission/page-level",
    name: "Permission",
    meta: {
      title: "权限演示",
      elIcon: "Lock",
      // 可以在根路由中设置角色
      roles: ["admin", "editor"],
      alwaysShow: true
    },
    children: [
      {
        path: "page-level",
        component: () => import("@/pages/demo/permission/page-level.vue"),
        name: "PermissionPageLevel",
        meta: {
          title: "页面级",
          // 或者在子路由中设置角色
          roles: ["admin"]
        }
      },
      {
        path: "button-level",
        component: () => import("@/pages/demo/permission/button-level.vue"),
        name: "PermissionButtonLevel",
        meta: {
          title: "按钮级",
          // 如果未设置角色，则表示：该页面不需要权限，但会继承根路由的角色
          roles: undefined
        }
      }
    ]
  }
]

/** 路由实例 */
export const router = createRouter({
  history: routerConfig.history,
  routes: routerConfig.thirdLevelRouteCache ? flatMultiLevelRoutes(constantRoutes) : constantRoutes
})

/** 重置路由 */
export function resetRouter() {
  try {
    // 注意：所有动态路由路由必须带有 Name 属性，否则可能会不能完全重置干净
    router.getRoutes().forEach((route) => {
      const { name, meta } = route
      if (name && meta.roles?.length) {
        router.hasRoute(name) && router.removeRoute(name)
      }
    })
  } catch {
    // 强制刷新浏览器也行，只是交互体验不是很好
    location.reload()
  }
}

// 注册路由导航守卫
registerNavigationGuard(router)
