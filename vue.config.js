module.exports = {
  // 开发服务器配置（解决跨域）
  devServer: {
    port: 8080, // 前端项目端口，避免和后端冲突
    open: true, // 启动后自动打开浏览器
    proxy: {
      // 匹配所有以 /api 开头的请求
      '/api': {
        target: process.env.VUE_APP_BASE_API, // 目标后端地址
        changeOrigin: true, // 开启跨域
        pathRewrite: {
          '^/api': '' // 去掉请求路径中的 /api 前缀（如果后端没加/api则配置）
        }
      }
    }
  },
  // 打包配置
  outputDir: 'dist',
  assetsDir: 'static',
  lintOnSave: false // 关闭eslint校验（避免新手被语法报错困扰）
}