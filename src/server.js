// 商业决策智能体系统 - 主服务器
const express = require('express');
const path = require('path');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const WebSocket = require('ws');

// 导入配置和模块
const config = require('./config');
const databaseModule = require('./modules/database');
const aiModule = require('./modules/ai');
const dataCollector = require('./modules/dataCollector');
const analysisEngine = require('./modules/analysisEngine');
const apiRoutes = require('./routes/api');
const logger = require('./utils/logger');

// 创建Express应用
const app = express();
const server = createServer(app);

// 创建WebSocket服务器
const wss = new WebSocket.Server({ 
    server, 
    path: config.visualization.websocket.path 
});

// 配置CORS
app.use(cors(config.security.cors));

// 配置请求限制
if (config.security.rateLimit.enabled) {
    const limiter = rateLimit({
        windowMs: config.security.rateLimit.windowMs,
        max: config.security.rateLimit.max,
        message: { error: '请求过于频繁，请稍后再试' }
    });
    app.use(limiter);
}

// 解析JSON请求体
app.use(express.json());

// 健康检查路由
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API路由
app.use('/api', apiRoutes);

// WebSocket连接处理
wss.on('connection', (ws) => {
    logger.info('WebSocket客户端连接成功');
    
    // 发送初始连接消息
    ws.send(JSON.stringify({
        type: 'connection',
        message: '连接成功',
        timestamp: new Date().toISOString()
    }));
    
    // 处理客户端消息
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            logger.info('收到WebSocket客户端消息:', data);
            
            // 处理不同类型的消息
            switch (data.type) {
                case 'subscribe':
                    // 处理订阅请求
                    logger.info(`客户端订阅了 ${data.topic} 主题`);
                    break;
                case 'unsubscribe':
                    // 处理取消订阅请求
                    logger.info(`客户端取消订阅了 ${data.topic} 主题`);
                    break;
                default:
                    logger.warn('未知的WebSocket消息类型:', data.type);
            }
        } catch (error) {
            logger.error('处理WebSocket消息出错:', error);
        }
    });
    
    // 处理连接关闭
    ws.on('close', () => {
        logger.info('WebSocket客户端连接关闭');
    });
    
    // 处理错误
    ws.on('error', (error) => {
        logger.error('WebSocket连接错误:', error);
    });
});

// 广播消息到所有客户端
function broadcastMessage(message) {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(message));
        }
    });
}

// 404处理
app.use((req, res) => {
    res.status(404).json({ error: '未找到请求的资源' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    logger.error('服务器错误:', err);
    res.status(500).json({ error: '服务器内部错误', message: err.message });
});

// 初始化系统
async function initSystem() {
    logger.info('正在初始化ChatBI系统...');
    
    try {
        // 初始化数据库
        await databaseModule.init();
        logger.info('数据库模块初始化成功');
        
        // 初始化AI模块
        await aiModule.init();
        logger.info('AI模块初始化成功');
        
        // 初始化分析引擎
        await analysisEngine.init();
        logger.info('分析引擎初始化成功');
        
        // 启动数据采集模块
        await dataCollector.start();
        logger.info('数据采集模块启动成功');
        
        // 启动服务器
        server.listen(config.server.port, config.server.host, () => {
            logger.info(`ChatBI服务器正在运行，访问地址: http://${config.server.host}:${config.server.port}`);
            logger.info('WebSocket服务运行在:', config.visualization.websocket.path);
            logger.info('\nAPI端点:');
            logger.info('  GET    /health           - 健康检查');
            logger.info('  GET    /api/sales        - 获取销售数据');
            logger.info('  GET    /api/users        - 获取用户数据');
            logger.info('  POST   /api/ai-analyze   - AI智能分析');
            logger.info('  GET    /api/status       - 获取系统状态');
            logger.info('  POST   /api/analyze/*    - 执行分析任务');
            logger.info('  POST   /api/nlp/parse    - 解析自然语言指令');
            logger.info('\n系统配置:');
            logger.info(`  AI提供商: ${config.ai.provider}`);
            logger.info(`  端口: ${config.server.port}`);
            logger.info(`  数据库: ${config.db.host}/${config.db.database}`);
        });
        
        logger.info('ChatBI系统初始化完成');
    } catch (error) {
        logger.error('初始化系统时出错:', error);
        throw error;
    }
}

// 优雅关闭
async function gracefulShutdown() {
    logger.info('正在关闭ChatBI系统...');
    
    try {
        // 停止数据采集模块
        await dataCollector.stop();
        logger.info('数据采集模块已停止');
        
        // 关闭数据库连接
        await databaseModule.close();
        logger.info('数据库连接已关闭');
        
        // 关闭WebSocket服务器
        wss.close(() => {
            logger.info('WebSocket服务器已关闭');
        });
        
        // 关闭HTTP服务器
        server.close(() => {
            logger.info('HTTP服务器已关闭');
            logger.info('系统已成功关闭');
            process.exit(0);
        });
        
        // 设置超时，防止关闭过程无限等待
        setTimeout(() => {
            logger.error('系统关闭超时，强制退出');
            process.exit(1);
        }, 10000);
        
    } catch (error) {
        logger.error('关闭系统时出错:', error);
        process.exit(1);
    }
}

// 监听终止信号
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

// 导出WebSocket广播函数，供其他模块使用
module.exports.broadcastMessage = broadcastMessage;

// 启动系统
initSystem().catch(error => {
    logger.error('初始化系统时出错:', error);
    process.exit(1);
});