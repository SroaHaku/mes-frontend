const http = require('http'); // 必须引入原生http模块
const express = require('express');
const app = express();

// 1. 关键：创建HTTP服务器时显式设置请求头大小限制（单位：字节，1024*1024=1MB）
const server = http.createServer(app);
server.maxHeaderSize = 1024 * 1024; // 设为1MB，远超当前58字节的请求头

// 2. 补充：关闭Express的压缩中间件（若有，可能导致头信息异常）
// 若之前用了 compression 中间件，先注释掉，测试是否冲突
// const compression = require('compression');
// app.use(compression());

// 3. 保留请求体配置（虽当前登录请求体可能不大，但避免后续问题）
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// 4. 新增：打印实际收到的请求头（用于服务器端验证）
app.use((req, res, next) => {
  // 计算服务器端实际收到的请求头大小
  const headerSize = Object.entries(req.headers).reduce((total, [key, value]) => {
    return total + key.length + String(value).length + 4;
  }, 0);
  next();
});

// 5. 登录接口（确保路由路径与前端请求的 /api/auth/login 匹配）
app.post('/api/auth/login', (req, res) => {
  res.send({ code: 200, message: '登录请求已接收' });
});

// 6. 启动服务器，监听8080端口
const port = 8080;
server.listen(port, () => {
});