// 游戏状态
let gameState = {
    players: new Map(),
    map: new Array(100).fill(null).map(() => new Array(100).fill(0)),
    myPlayer: null,
    isConnected: false,
    isJoined: false
};

// DOM元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const colorPicker = document.getElementById('colorPicker');
const playerNameInput = document.getElementById('playerName');
const playerCountSpan = document.getElementById('playerCount');
const connectionStatusSpan = document.getElementById('connectionStatus');
const playersListDiv = document.getElementById('playersList');
const clearBtn = document.getElementById('clearBtn');
const joinBtn = document.getElementById('joinBtn');

// Socket.io连接
const socket = io();

// 画布尺寸
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const GRID_SIZE = 8; // 每个网格8像素
const MAP_WIDTH = 100;
const MAP_HEIGHT = 100;

// 初始化游戏
function initGame() {
    console.log('🎮 初始化游戏...');
    
    // 设置画布
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    
    // 绘制网格
    drawGrid();
    
    // 绑定事件
    bindEvents();
    
    // 开始游戏循环
    gameLoop();
    
    console.log('✅ 游戏初始化完成');
}

// 绘制网格
function drawGrid() {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.5;
    
    // 绘制垂直线
    for (let x = 0; x <= MAP_WIDTH; x++) {
        ctx.beginPath();
        ctx.moveTo(x * GRID_SIZE, 0);
        ctx.lineTo(x * GRID_SIZE, CANVAS_HEIGHT);
        ctx.stroke();
    }
    
    // 绘制水平线
    for (let y = 0; y <= MAP_HEIGHT; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * GRID_SIZE);
        ctx.lineTo(CANVAS_WIDTH, y * GRID_SIZE);
        ctx.stroke();
    }
}

// 绘制地图
function drawMap() {
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            if (gameState.map[y][x] !== 0) {
                ctx.fillStyle = gameState.map[y][x];
                ctx.fillRect(x * GRID_SIZE, y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
            }
        }
    }
}

// 绘制玩家
function drawPlayers() {
    gameState.players.forEach(player => {
        // 绘制玩家圆点
        ctx.fillStyle = player.color;
        ctx.beginPath();
        ctx.arc(
            player.x * GRID_SIZE + GRID_SIZE / 2,
            player.y * GRID_SIZE + GRID_SIZE / 2,
            GRID_SIZE / 2 - 1,
            0,
            2 * Math.PI
        );
        ctx.fill();
        
        // 绘制玩家边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 绘制玩家名称
        ctx.fillStyle = '#000000';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(
            player.name,
            player.x * GRID_SIZE + GRID_SIZE / 2,
            player.y * GRID_SIZE - 2
        );
    });
}

// 游戏循环
function gameLoop() {
    // 清空画布
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 绘制网格
    drawGrid();
    
    // 绘制地图
    drawMap();
    
    // 绘制玩家
    drawPlayers();
    
    // 继续下一帧
    requestAnimationFrame(gameLoop);
}

// 绑定事件
function bindEvents() {
    // 画布点击事件
    canvas.addEventListener('click', handleCanvasClick);
    
    // 按钮事件
    clearBtn.addEventListener('click', handleClearMap);
    joinBtn.addEventListener('click', handleJoinGame);
    
    // 颜色选择器事件
    colorPicker.addEventListener('change', handleColorChange);
    
    // 玩家名称输入事件
    playerNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleJoinGame();
        }
    });
}

// 处理画布点击
function handleCanvasClick(e) {
    if (!gameState.isJoined) {
        alert('请先加入游戏！');
        return;
    }
    
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / GRID_SIZE);
    const y = Math.floor((e.clientY - rect.top) / GRID_SIZE);
    
    // 边界检查
    if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
        // 发送移动数据到服务器
        socket.emit('move', { x, y });
    }
}

// 处理清空地图
function handleClearMap() {
    if (!gameState.isJoined) {
        alert('请先加入游戏！');
        return;
    }
    
    if (confirm('确定要清空整个地图吗？')) {
        socket.emit('clearMap');
    }
}

// 处理加入游戏
function handleJoinGame() {
    if (gameState.isJoined) {
        alert('你已经加入游戏了！');
        return;
    }
    
    const playerName = playerNameInput.value.trim() || `玩家${Date.now()}`;
    const playerColor = colorPicker.value;
    
    if (playerName.length > 10) {
        alert('玩家名称不能超过10个字符！');
        return;
    }
    
    // 发送加入游戏请求
    socket.emit('join', {
        name: playerName,
        color: playerColor,
        x: Math.floor(Math.random() * MAP_WIDTH),
        y: Math.floor(Math.random() * MAP_HEIGHT)
    });
    
    joinBtn.disabled = true;
    joinBtn.textContent = '已加入';
}

// 处理颜色变化
function handleColorChange() {
    if (gameState.myPlayer) {
        gameState.myPlayer.color = colorPicker.value;
    }
}

// 更新玩家列表显示
function updatePlayersList() {
    playersListDiv.innerHTML = '';
    
    if (gameState.players.size === 0) {
        playersListDiv.innerHTML = '<p class="no-players">暂无玩家</p>';
        return;
    }
    
    gameState.players.forEach(player => {
        const playerDiv = document.createElement('div');
        playerDiv.className = 'player-item';
        playerDiv.innerHTML = `
            <div class="player-color" style="background-color: ${player.color}"></div>
            <span class="player-name">${player.name}</span>
        `;
        playersListDiv.appendChild(playerDiv);
    });
}

// 更新玩家计数
function updatePlayerCount() {
    playerCountSpan.textContent = `玩家: ${gameState.players.size}`;
}

// 更新连接状态
function updateConnectionStatus(connected) {
    gameState.isConnected = connected;
    if (connected) {
        connectionStatusSpan.textContent = '● 已连接';
        connectionStatusSpan.className = 'status-connected';
    } else {
        connectionStatusSpan.textContent = '● 未连接';
        connectionStatusSpan.className = 'status-disconnected';
    }
}

// Socket.io事件处理
socket.on('connect', () => {
    console.log('✅ 连接到服务器');
    updateConnectionStatus(true);
});

socket.on('disconnect', () => {
    console.log('❌ 与服务器断开连接');
    updateConnectionStatus(false);
    gameState.isJoined = false;
    joinBtn.disabled = false;
    joinBtn.textContent = '🎮 加入游戏';
});

socket.on('error', (message) => {
    console.error('服务器错误:', message);
    alert('错误: ' + message);
    joinBtn.disabled = false;
    joinBtn.textContent = '🎮 加入游戏';
});

socket.on('playerJoined', (player) => {
    console.log('玩家加入:', player.name);
    gameState.players.set(player.id, player);
    updatePlayersList();
    updatePlayerCount();
});

socket.on('playerLeft', (playerId) => {
    console.log('玩家离开:', playerId);
    gameState.players.delete(playerId);
    updatePlayersList();
    updatePlayerCount();
});

socket.on('playerMoved', (data) => {
    const player = gameState.players.get(data.id);
    if (player) {
        player.x = data.x;
        player.y = data.y;
        player.color = data.color;
        player.name = data.name;
    }
});

socket.on('mapUpdated', (data) => {
    if (data.x >= 0 && data.x < MAP_WIDTH && data.y >= 0 && data.y < MAP_HEIGHT) {
        gameState.map[data.y][data.x] = data.color;
    }
});

socket.on('mapCleared', () => {
    console.log('地图已清空');
    gameState.map = new Array(100).fill(null).map(() => new Array(100).fill(0));
});

socket.on('gameState', (data) => {
    console.log('收到游戏状态');
    
    // 更新玩家列表
    gameState.players.clear();
    data.players.forEach(player => {
        gameState.players.set(player.id, player);
    });
    
    // 更新地图
    gameState.map = data.map;
    
    // 更新UI
    updatePlayersList();
    updatePlayerCount();
    
    // 标记为已加入
    gameState.isJoined = true;
    joinBtn.disabled = true;
    joinBtn.textContent = '已加入';
    
    console.log(`✅ 成功加入游戏，当前玩家数: ${gameState.players.size}`);
});

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', initGame);

// 页面卸载时清理
window.addEventListener('beforeunload', () => {
    if (gameState.isJoined) {
        socket.emit('disconnect');
    }
});
