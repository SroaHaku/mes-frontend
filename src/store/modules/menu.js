const state = {
  menuList: []
}

const mutations = {
  SET_MENU_LIST: (state, menuList) => {
    state.menuList = menuList
  },
  CLEAR_MENU_LIST: (state) => {
    state.menuList = []
  }
}

const actions = {
  loadMenuList({ commit }) {
    return new Promise((resolve, reject) => {
      getUserMenuTree().then(res => {
        const menuTree = buildMenuTree(res.data)
        commit('SET_MENU_LIST', menuTree)
        resolve(menuTree)
      }).catch(error => {
        reject(error)
      })
    })
  },
  refreshMenuList({ commit }) {
    return new Promise((resolve, reject) => {
      getUserMenuTree().then(res => {
        const menuTree = buildMenuTree(res.data)
        commit('SET_MENU_LIST', menuTree)
        resolve(menuTree)
      }).catch(error => {
        reject(error)
      })
    })
  }
}

const getters = {
  menuList: state => state.menuList,
  flatMenuList: state => {
    const flatten = (menus) => {
      let result = []
      menus.forEach(menu => {
        result.push(menu)
        if (menu.children && menu.children.length > 0) {
          result = result.concat(flatten(menu.children))
        }
      })
      return result
    }
    return flatten(state.menuList)
  }
}

// 复用树形构建函数
function buildMenuTree(menuList) {
  const menuMap = new Map()
  const rootMenus = []
  
  menuList.forEach(menu => {
    menu.children = menu.children || []
    menuMap.set(menu.id, menu)
  })
  
  menuList.forEach(menu => {
    if (menu.parentId === 0) {
      rootMenus.push(menu)
    } else {
      const parent = menuMap.get(menu.parentId)
      if (parent) parent.children.push(menu)
    }
  })
  
  return rootMenus
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}