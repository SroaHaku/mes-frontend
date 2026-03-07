module.exports = {
  // 开发环境代理配置（核心修改）
  devServer: {
    port: 8081, // 前端端口不变
    open: true,
    proxy: {
      // 匹配所有以 /api 开头的请求
      '/api': {
        target: 'http://localhost:8080', // 后端地址
        changeOrigin: true, // 开启跨域
        pathRewrite: {
          // 前端请求 /api/xxx → 转发到后端 http://localhost:8080/api/xxx
          '^/api': '/api' 
        }
      }
    }
  },
  productionSourceMap: false,
  lintOnSave: false // 保留ESLint关闭配置（如果之前加了）
}