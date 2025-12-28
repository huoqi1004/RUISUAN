// NLP服务
const express = require('express');
const cors = require('cors');
const config = require('../../config');
const logger = require('../../utils/logger');
const aiModule = require('../../modules/ai');

const app = express();
const PORT = 3003;

// 配置CORS
app.use(cors(config.security.cors));

// 解析JSON请求体
app.use(express.json());

// 健康检查路由
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'nlp-service' });
});

// NLP指令解析路由
app.post('/api/nlp/parse', async (req, res) => {
    try {
        const { command } = req.body;
        const result = await aiModule.parseCommand(command);
        res.json({
            success: true,
            result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('NLP指令解析失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 指令建议路由
app.get('/api/nlp/suggestions', async (req, res) => {
    try {
        const { prefix } = req.query;
        const suggestions = await aiModule.generateCommandSuggestions(prefix);
        res.json({
            success: true,
            suggestions,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('生成指令建议失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 切换AI提供商路由
app.post('/api/nlp/switch-provider', async (req, res) => {
    try {
        const { provider } = req.body;
        const success = aiModule.switchProvider(provider);
        res.json({
            success,
            provider: success ? provider : aiModule.provider,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('切换AI提供商失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 404处理
app.use((req, res) => {
    res.status(404).json({ error: '未找到请求的资源' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    logger.error('NLP服务错误:', err);
    res.status(500).json({ error: '服务器内部错误', message: err.message });
});

// 初始化NLP服务
async function init() {
    try {
        await aiModule.init();
        logger.info('NLP服务初始化成功');
        
        // 启动服务器
        app.listen(PORT, () => {
            logger.info(`NLP服务正在运行，端口: ${PORT}`);
        });
    } catch (error) {
        logger.error('初始化NLP服务失败:', error);
        process.exit(1);
    }
}

// 优雅关闭
process.on('SIGINT', () => {
    logger.info('正在关闭NLP服务...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    logger.info('正在关闭NLP服务...');
    process.exit(0);
});

// 启动服务
init();
