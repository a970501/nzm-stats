# 逆战：未来数据统计项目文档

## 1. 项目概述

逆战：未来数据统计是一个基于Fastify框架开发的Node.js服务，用于获取和展示《逆战：未来》游戏的玩家战绩数据。

### 主要功能：
- QQ空间扫码登录认证
- 游戏战绩数据统计与分析
- 武器图鉴展示
- 塔防图鉴展示
- 插件图鉴展示
- 地图详情统计
- 对局记录查询

## 2. 目录结构说明

```
NZM-master/
├── nzm-master-fastify/         # 主要项目目录
│   ├── src/                    # 源代码目录
│   │   ├── auth.js             # 认证相关代码
│   │   ├── collection.js       # 图鉴相关代码
│   │   ├── index.js            # 入口文件
│   │   ├── stats.js            # 统计相关代码
│   │   └── utils.js            # 工具函数
│   ├── public/                 # 静态资源目录
│   │   ├── images/             # 图片资源
│   │   ├── app.js              # 前端JavaScript
│   │   ├── index.html          # 前端HTML
│   │   └── style.css           # 前端CSS
│   ├── analytics-service/      # 分析服务目录
│   ├── node_modules/           # 依赖包
│   ├── package.json            # 项目配置
│   ├── package-lock.json       # 依赖锁定
│   ├── server.js               # 服务器入口
│   └── start_server.bat        # 启动脚本
├── server.js                   # 服务器配置文件
├── deploy.sh                   # 部署脚本
├── Dockerfile                  # Docker配置
├── ssh.pem                     # SSH密钥
└── nzm-project.zip             # 项目压缩包
```

## 3. 环境配置要求

### 系统要求：
- Windows/Linux/macOS
- Node.js 16.0.0 或更高版本
- npm 7.0.0 或更高版本

### 依赖包：
- fastify: Web框架
- @fastify/static: 静态文件服务
- @fastify/cors: 跨域请求处理
- pino-pretty: 日志美化

## 4. 安装步骤

### 本地环境安装：
1. 克隆或下载项目到本地
2. 进入项目目录：
   ```bash
   cd NZM-master/nzm-master-fastify
   ```
3. 安装依赖：
   ```bash
   npm install
   ```

### 服务器部署：
1. 将项目上传到服务器
2. 进入项目目录
3. 安装依赖
4. 使用PM2管理进程：
   ```bash
   pm2 start server.js --name nzm-stats
   ```

## 5. 启动方法

### 本地启动：
- 双击 `start_server.bat` 文件
- 或在命令行中运行：
  ```bash
  node server.js
  ```

### 服务器启动：
- 使用PM2启动：
  ```bash
  pm2 start server.js --name nzm-stats
  ```
- 查看服务状态：
  ```bash
  pm2 status
  ```
- 查看服务日志：
  ```bash
  pm2 logs nzm-stats
  ```

## 6. 核心功能模块说明

### 6.1 认证模块 (auth.js)
- 生成QQ空间登录二维码
- 轮询登录状态
- 处理登录回调

### 6.2 统计模块 (stats.js)
- 获取玩家游戏数据
- 分析游戏模式统计
- 处理地图详情数据
- 生成对局记录

### 6.3 图鉴模块 (collection.js)
- 获取武器图鉴数据
- 获取塔防图鉴数据
- 获取插件图鉴数据
- 处理碎片进度数据

### 6.4 前端模块 (public/)
- 登录页面
- 数据展示页面
- 图鉴页面
- 响应式设计

## 7. 常见问题解决方案

### 7.1 扫码登录失败
- 尝试多次刷新网页后重新扫码
- 使用手机流量而非WiFi扫码
- 检查网络连接是否正常

### 7.2 数据加载失败
- 确保已在手机QQ中同意《逆战未来工具箱》小程序的协议
- 检查Cookie是否过期，可尝试重新登录

### 7.3 外部图片加载失败
- 检查网络连接
- 确保服务器已移除CSP限制

### 7.4 服务启动失败
- 检查端口是否被占用
- 检查依赖是否正确安装
- 查看日志以获取详细错误信息

## 8. 维护指南

### 8.1 代码维护
- 定期更新依赖包
- 监控服务运行状态
- 备份重要数据

### 8.2 性能优化
- 使用PM2进行进程管理
- 配置适当的内存限制
- 优化数据库查询

### 8.3 安全维护
- 定期更新SSH密钥
- 限制服务器访问权限
- 监控异常登录尝试

## 9. API接口说明

### 9.1 认证接口
- GET `/api/auth/qr` - 获取登录二维码
- GET `/api/auth/check` - 检查登录状态

### 9.2 数据接口
- GET `/api/stats` - 获取统计数据
- GET `/api/detail` - 获取详细数据
- GET `/api/collection` - 获取图鉴数据

### 9.3 健康检查
- GET `/api/health` - 服务健康状态

## 10. 联系方式

如有问题或建议，请通过以下方式联系：
- 项目地址：https://github.com/HaMan412/NZM
- 维护者：HaMan412

---

**注意**：本项目仅用于个人学习和研究，请勿用于商业用途。所有游戏数据均来自官方API，尊重游戏开发者的知识产权。