// src/store/modules/menu.js
const state = {
  menuList: []
}

const mutations = {
  SET_MENU_LIST(state, list) {
    state.menuList = list
  }
}

const actions = {
  setMenuList({ commit }, list) {
    commit('SET_MENU_LIST', list)
  }
}

const getters = {
  menuList: state => state.menuList
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}
