// 分析引擎服务
const express = require('express');
const cors = require('cors');
const config = require('../../config');
const logger = require('../../utils/logger');
const analysisEngine = require('../../modules/analysisEngine');

const app = express();
const PORT = 3002;

// 配置CORS
app.use(cors(config.security.cors));

// 解析JSON请求体
app.use(express.json());

// 健康检查路由
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'analysis-engine' });
});

// 趋势分析路由
app.post('/api/analyze/trend', async (req, res) => {
    try {
        const { data, params } = req.body;
        const result = await analysisEngine.trendAnalysis(data, params);
        res.json({
            success: true,
            result,
            algorithm: 'trend-analysis',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('趋势分析失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 预测模型路由
app.post('/api/analyze/prediction', async (req, res) => {
    try {
        const { data, params } = req.body;
        const result = await analysisEngine.prediction(data, params);
        res.json({
            success: true,
            result,
            algorithm: 'prediction',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('预测模型失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 多维度对比路由
app.post('/api/analyze/multi-dimension', async (req, res) => {
    try {
        const { data, dimensions, metrics, filters } = req.body;
        const result = await analysisEngine.multiDimensionComparison(data, dimensions, metrics, filters);
        res.json({
            success: true,
            result,
            algorithm: 'multi-dimension',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('多维度对比失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 聚类分析路由
app.post('/api/analyze/clustering', async (req, res) => {
    try {
        const { data, params } = req.body;
        const result = await analysisEngine.clustering(data, params);
        res.json({
            success: true,
            result,
            algorithm: 'clustering',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('聚类分析失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 自定义分析任务路由
app.post('/api/analyze/custom', async (req, res) => {
    try {
        const { task, data, params } = req.body;
        const result = await analysisEngine.customAnalysis(task, data, params);
        res.json({
            success: true,
            result,
            task,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('自定义分析任务失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 404处理
app.use((req, res) => {
    res.status(404).json({ error: '未找到请求的资源' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    logger.error('分析引擎服务错误:', err);
    res.status(500).json({ error: '服务器内部错误', message: err.message });
});

// 初始化分析引擎
async function init() {
    try {
        await analysisEngine.init();
        logger.info('分析引擎初始化成功');
        
        // 启动服务器
        app.listen(PORT, () => {
            logger.info(`分析引擎服务正在运行，端口: ${PORT}`);
        });
    } catch (error) {
        logger.error('初始化分析引擎失败:', error);
        process.exit(1);
    }
}

// 优雅关闭
process.on('SIGINT', () => {
    logger.info('正在关闭分析引擎服务...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    logger.info('正在关闭分析引擎服务...');
    process.exit(0);
});

// 启动服务
init();
