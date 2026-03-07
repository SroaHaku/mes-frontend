import Vue from 'vue'
import Router from 'vue-router'

// 提前引入ElementUI的图标（确保侧边栏图标正常显示）
import ElementUI from 'element-ui'
Vue.use(ElementUI)

// 1. 定义临时空组件（替代所有缺失的页面，避免编译错误）
const EmptyComponent = {
  render: h => h('div', { style: { padding: '20px', fontSize: '16px' } }, '页面开发中...')
}

// 2. 定义侧边栏组件（内联，无需外部文件）
const Sidebar = {
  props: ['menuList'],
  components: {
    SidebarItem: {
      props: ['menu'],
      methods: {
        getMenuPath(menu) {
          if (menu.parentId !== 0) {
            const flatMenus = []
            const flatten = (menus) => {
              menus.forEach(item => {
                flatMenus.push(item)
                if (item.children && item.children.length > 0) flatten(item.children)
              })
            }
            flatten(this.$parent.menuList)
            const parentMenu = flatMenus.find(item => item.id === menu.parentId)
            if (parentMenu && parentMenu.path) {
              return `${parentMenu.path}/${menu.path}`
            }
          }
          return menu.path
        }
      },
      render(h) {
        // 有子菜单的目录
        if (this.menu.children && this.menu.children.length > 0 && this.menu.menuType === 0) {
          return h('el-submenu', { props: { index: this.menu.path || `menu_${this.menu.id}` } }, [
            h('template', { slot: 'title' }, [
              h('i', { class: 'el-icon-menu' }),
              h('span', this.menu.menuName)
            ]),
            this.menu.children.map(child => h('sidebar-item', { props: { menu: child }, key: child.id }))
          ])
        } 
        // 无子女菜单
        else if (this.menu.menuType === 1) {
          return h('el-menu-item', { props: { index: this.getMenuPath(this.menu) } }, [
            h('i', { class: 'el-icon-setting' }),
            h('span', { slot: 'title' }, this.menu.menuName)
          ])
        } 
        // 空目录隐藏
        else {
          return h('span')
        }
      }
    }
  },
  computed: {
    // 从Vuex获取菜单列表（如果未加载则为空）
    menuListData() {
      return this.$store && this.$store.getters['menu/menuList'] ? this.$store.getters['menu/menuList'] : []
    }
  },
  render(h) {
    return h('el-menu', {
      props: {
        defaultActive: this.$route.path,
        class: 'el-menu-vertical-demo',
        background: '#2e3b4e',
        textColor: '#fff',
        activeTextColor: '#ffd04b',
        router: true,
        uniqueOpened: true
      },
      style: { borderRight: 'none', height: '100vh', width: '200px' }
    }, [
      this.menuListData.map(menu => h('sidebar-item', { props: { menu }, key: menu.id }))
    ])
  }
}

// 3. 定义Layout布局组件（内联，包含侧边栏）
const Layout = {
  components: { Sidebar },
  render(h) {
    return h('div', { style: { display: 'flex', height: '100vh' } }, [
      // 侧边栏
      h('Sidebar'),
      // 主内容区
      h('div', { style: { flex: 1, padding: '20px', backgroundColor: '#f5f5f5', overflowY: 'auto' } }, [
        h('router-view')
      ])
    ])
  }
}

// 4. 定义登录组件（内联，包含登录逻辑）
const Login = {
  data() {
    return {
      loginForm: {
        username: 'admin',
        password: '123456'
      }
    }
  },
  methods: {
    handleLogin() {
      // 模拟登录：存储token和userId
      localStorage.setItem('token', 'mes-token-2026')
      localStorage.setItem('userId', '1')
      // 跳转到首页
      this.$router.push('/home')
    }
  },
  render(h) {
    return h('div', { style: { width: '400px', margin: '100px auto', padding: '20px', border: '1px solid #e6e6e6', borderRadius: '8px' } }, [
      h('el-form', {
        props: { model: this.loginForm, labelWidth: '80px' },
        on: { submit: (e) => e.preventDefault() }
      }, [
        h('el-form-item', { props: { label: '用户名' } }, [
          h('el-input', { model: { value: this.loginForm.username, callback: (v) => { this.loginForm.username = v } } })
        ]),
        h('el-form-item', { props: { label: '密码' } }, [
          h('el-input', { props: { type: 'password' }, model: { value: this.loginForm.password, callback: (v) => { this.loginForm.password = v } } })
        ]),
        h('el-form-item', [
          h('el-button', { 
            props: { type: 'primary' },
            on: { click: this.handleLogin }
          }, '登录')
        ])
      ])
    ])
  }
}

// 5. 定义404组件（内联）
const NotFound = {
  render(h) {
    return h('div', { style: { textAlign: 'center', padding: '100px' } }, [
      h('h1', { style: { fontSize: '80px', color: '#f56c6c' } }, '404'),
      h('p', { style: { fontSize: '18px', margin: '20px 0' } }, '页面不存在'),
      h('el-button', { 
        on: { click: () => this.$router.push('/home') }
      }, '返回首页')
    ])
  }
}

// 6. 初始化Vue Router
Vue.use(Router)

// 7. 导出路由实例
export default new Router({
  mode: 'hash', // 使用hash模式，避免history模式的服务器配置问题
  routes: [
    {
      path: '/',
      name: 'Layout',
      component: Layout,
      redirect: '/home', // 重定向到首页
      children: [
        // 静态首页（临时）
        {
          path: 'home',
          name: 'Home',
          component: EmptyComponent,
          meta: { title: '首页', icon: 'el-icon-s-home' }
        }
      ]
    },
    // 登录页
    {
      path: '/login',
      name: 'Login',
      component: Login,
      hidden: true
    },
    // 404页面（必须放在最后）
    {
      path: '*',
      component: NotFound,
      hidden: true
    }
  ],
  // 解决路由跳转后滚动条位置问题
  scrollBehavior(to, from, savedPosition) {
    return { x: 0, y: 0 }
  }
})