# 🎨 多人着色游戏

一个基于WebSocket的实时多人协作着色游戏，支持多人在线同时创作。

## ✨ 功能特性

- 🎮 **实时多人游戏** - 支持最多100人同时在线
- 🎨 **协作着色** - 玩家移动时给地图着色
- 🌈 **自定义颜色** - 每个玩家可以选择自己的颜色
- 👥 **玩家管理** - 实时显示在线玩家列表
- 📱 **响应式设计** - 支持桌面和移动设备
- ⚡ **实时同步** - 基于WebSocket的即时通信

## 🚀 快速开始

### 环境要求

- Node.js >= 14.0.0
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 生产模式

```bash
npm start
```

### 访问游戏

打开浏览器访问：http://localhost:3000

## 🎯 游戏玩法

1. **加入游戏** - 输入玩家名称，选择颜色，点击"加入游戏"
2. **移动玩家** - 点击画布上的任意位置移动你的玩家
3. **协作着色** - 移动时会给地图着色，与其他玩家一起创作
4. **清空地图** - 可以清空整个地图重新开始

## 🛠️ 技术栈

- **后端**: Node.js + Express + Socket.io
- **前端**: HTML5 Canvas + JavaScript + CSS3
- **通信**: WebSocket实时通信
- **部署**: PM2进程管理

## 📁 项目结构

```
multiplayer-coloring-game/
├── server.js              # 服务器主文件
├── package.json           # 项目配置
├── ecosystem.config.js    # PM2配置
├── .gitignore            # Git忽略文件
├── README.md             # 项目说明
└── public/               # 静态文件目录
    ├── index.html        # 主页面
    ├── style.css         # 样式文件
    └── game.js           # 游戏逻辑
```

## 🚀 部署指南

### 使用PM2部署

1. **安装PM2**
```bash
npm install -g pm2
```

2. **启动应用**
```bash
pm2 start ecosystem.config.js
```

3. **设置开机自启**
```bash
pm2 save
pm2 startup
```

### 使用Docker部署

```bash
# 构建镜像
docker build -t multiplayer-game .

# 运行容器
docker run -p 3000:3000 multiplayer-game
```

## 🔧 配置说明

### 环境变量

- `PORT`: 服务器端口（默认: 3000）
- `NODE_ENV`: 运行环境（development/production）

### 游戏配置

- 地图大小: 100x100 网格
- 最大玩家数: 100人
- 移动频率限制: 50ms
- 不活跃清理: 5分钟

## 📊 性能优化

- 移动频率限制防止刷屏
- 定期清理不活跃玩家
- 内存使用优化
- 数据压缩传输

## 🐛 问题排查

### 常见问题

1. **无法连接服务器**
   - 检查端口是否被占用
   - 确认防火墙设置

2. **玩家移动不流畅**
   - 检查网络连接
   - 降低移动频率

3. **内存使用过高**
   - 重启服务器
   - 检查是否有内存泄漏

### 日志查看

```bash
# 查看PM2日志
pm2 logs multiplayer-coloring-game

# 查看错误日志
pm2 logs multiplayer-coloring-game --err
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者！

---

**享受游戏，创造艺术！** 🎨✨
