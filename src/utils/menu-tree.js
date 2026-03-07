// src/utils/menu-tree.js

export function buildMenuTree(menuList, parentId = 0) {
  const tree = []
  
  if (!menuList || !Array.isArray(menuList)) {
    return tree
  }
  
  menuList.forEach(menu => {
    if (menu.parentId === parentId && menu.status === 1 && menu.delFlag === 0) {
      const menuItem = {
        ...menu,
        children: []
      }
      
      const children = buildMenuTree(menuList, menu.id)
      if (children.length > 0) {
        menuItem.children = children
      }
      
      tree.push(menuItem)
    }
  })
  
  return tree
}
