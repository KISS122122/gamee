const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// 游戏状态
const gameState = {
  players: new Map(),
  map: new Array(100).fill(null).map(() => new Array(100).fill(0)),
  maxPlayers: 100
};

// 静态文件服务
app.use(express.static('public'));

// 根路径
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// WebSocket连接处理
io.on('connection', (socket) => {
  console.log('玩家连接:', socket.id);
  
  // 玩家加入游戏
  socket.on('join', (playerData) => {
    // 检查服务器是否已满
    if (gameState.players.size >= gameState.maxPlayers) {
      socket.emit('error', '服务器已满，请稍后再试');
      return;
    }
    
    // 创建玩家对象
    const player = {
      id: socket.id,
      x: playerData.x || Math.floor(Math.random() * 100),
      y: playerData.y || Math.floor(Math.random() * 100),
      color: playerData.color || '#ff0000',
      lastMove: Date.now(),
      name: playerData.name || `玩家${gameState.players.size + 1}`
    };
    
    gameState.players.set(socket.id, player);
    
    // 广播新玩家加入
    io.emit('playerJoined', player);
    
    // 发送当前游戏状态给新玩家
    socket.emit('gameState', {
      players: Array.from(gameState.players.values()),
      map: gameState.map
    });
    
    console.log(`玩家 ${player.name} 加入游戏，当前玩家数: ${gameState.players.size}`);
  });
  
  // 玩家移动
  socket.on('move', (data) => {
    const player = gameState.players.get(socket.id);
    if (!player) return;
    
    // 移动频率限制（防止刷屏）
    if (Date.now() - player.lastMove < 50) return;
    
    // 边界检查
    if (data.x < 0 || data.x >= 100 || data.y < 0 || data.y >= 100) return;
    
    // 更新玩家位置
    const oldX = player.x;
    const oldY = player.y;
    player.x = data.x;
    player.y = data.y;
    player.lastMove = Date.now();
    
    // 更新地图着色
    gameState.map[data.y][data.x] = player.color;
    
    // 广播玩家移动
    io.emit('playerMoved', {
      id: socket.id,
      x: data.x,
      y: data.y,
      color: player.color,
      name: player.name
    });
    
    // 广播地图更新
    io.emit('mapUpdated', {
      x: data.x,
      y: data.y,
      color: player.color
    });
  });
  
  // 清空地图
  socket.on('clearMap', () => {
    gameState.map = new Array(100).fill(null).map(() => new Array(100).fill(0));
    io.emit('mapCleared');
    console.log(`玩家 ${socket.id} 清空了地图`);
  });
  
  // 获取玩家列表
  socket.on('getPlayers', () => {
    socket.emit('playersList', Array.from(gameState.players.values()));
  });
  
  // 玩家断开连接
  socket.on('disconnect', () => {
    const player = gameState.players.get(socket.id);
    if (player) {
      console.log(`玩家 ${player.name} 离开游戏`);
      gameState.players.delete(socket.id);
      io.emit('playerLeft', socket.id);
    }
  });
});

// 定期清理不活跃的玩家
setInterval(() => {
  const now = Date.now();
  for (const [id, player] of gameState.players) {
    if (now - player.lastMove > 300000) { // 5分钟无活动
      gameState.players.delete(id);
      io.emit('playerLeft', id);
      console.log(`清理不活跃玩家: ${player.name}`);
    }
  }
}, 60000); // 每分钟检查一次

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🎮 多人着色游戏服务器运行在端口 ${PORT}`);
  console.log(`🌐 访问地址: http://localhost:${PORT}`);
  console.log(`👥 最大玩家数: ${gameState.maxPlayers}`);
});
