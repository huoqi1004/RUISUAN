// API路由模块
const express = require('express');
const databaseModule = require('../modules/database');
const aiModule = require('../modules/ai');
const analysisEngine = require('../modules/analysisEngine');
const dataCollector = require('../modules/dataCollector');
const logger = require('../utils/logger');
const config = require('../config');

const router = express.Router();

// API: 获取销售数据
router.get('/sales', async (req, res) => {
    try {
        const { year, month } = req.query;
        const yearInt = year ? parseInt(year) : null;
        const monthInt = month ? parseInt(month) : null;
        
        const salesData = await databaseModule.getSalesData(yearInt, monthInt);
        res.json(salesData);
    } catch (error) {
        logger.error('获取销售数据失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 获取用户数据
router.get('/users', async (req, res) => {
    try {
        const { year, month } = req.query;
        const yearInt = year ? parseInt(year) : null;
        const monthInt = month ? parseInt(month) : null;
        
        const userData = await databaseModule.getUserData(yearInt, monthInt);
        res.json(userData);
    } catch (error) {
        logger.error('获取用户数据失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: AI分析
router.post('/ai-analyze', async (req, res) => {
    try {
        const { query, data } = req.body;
        
        if (!query) {
            return res.status(400).json({ error: '缺少query参数' });
        }
        
        // 如果没有提供数据，从数据库获取默认数据
        let analysisData = data;
        if (!analysisData || analysisData.length === 0) {
            // 获取最近的销售数据（使用正确的参数）
            analysisData = await databaseModule.getSalesData();
        }
        
        const analysisResult = await aiModule.analyze(query, analysisData);
        res.json(analysisResult);
    } catch (error) {
        logger.error('AI分析失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 趋势分析
router.post('/analyze/trend', async (req, res) => {
    try {
        let { data, metric, timeRange } = req.body;
        
        // 如果没有提供数据，从数据库获取
        if (!data || data.length === 0) {
            logger.info('未提供分析数据，从数据库获取销售数据');
            data = await databaseModule.getSalesData();
        }
        
        if (!metric || !timeRange) {
            return res.status(400).json({ error: '缺少必要参数metric或timeRange' });
        }
        
        const result = await analysisEngine.executeAnalysis('trendAnalysis', { data, metric, timeRange });
        res.json(result);
    } catch (error) {
        logger.error('趋势分析失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 预测模型
router.post('/analyze/prediction', async (req, res) => {
    try {
        const { data, metric, timeRange, forecastDays } = req.body;
        
        if (!data || !metric || !timeRange) {
            return res.status(400).json({ error: '缺少必要参数' });
        }
        
        const result = await analysisEngine.executeAnalysis('prediction', { 
            data, 
            metric, 
            timeRange, 
            forecastDays 
        });
        res.json(result);
    } catch (error) {
        logger.error('预测模型分析失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 多维度对比
router.post('/analyze/multi-dimension', async (req, res) => {
    try {
        const { data, metrics, dimensions, filters } = req.body;
        
        if (!data || !metrics || !dimensions) {
            return res.status(400).json({ error: '缺少必要参数' });
        }
        
        const result = await analysisEngine.executeAnalysis('multiDimension', { 
            data, 
            metrics, 
            dimensions, 
            filters 
        });
        res.json(result);
    } catch (error) {
        logger.error('多维度对比分析失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 聚类分析
router.post('/analyze/clustering', async (req, res) => {
    try {
        const { data, features, k } = req.body;
        
        if (!data || !features) {
            return res.status(400).json({ error: '缺少必要参数' });
        }
        
        const result = await analysisEngine.executeAnalysis('clustering', { 
            data, 
            features, 
            k 
        });
        res.json(result);
    } catch (error) {
        logger.error('聚类分析失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: NLP指令解析
router.post('/nlp/parse', async (req, res) => {
    try {
        const { command } = req.body;
        
        if (!command) {
            return res.status(400).json({ error: '缺少command参数' });
        }
        
        // 使用AI模块解析自然语言指令
        const result = await aiModule.parseCommand(command);
        res.json(result);
    } catch (error) {
        logger.error('NLP指令解析失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 用户登录
router.post('/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: '缺少用户名或密码' });
        }
        
        // 这里应该调用用户服务进行认证，暂时返回模拟数据
        res.json({
            token: 'mock-jwt-token',
            user: {
                id: 1,
                username: username,
                role: 'admin',
                email: `${username}@example.com`
            }
        });
    } catch (error) {
        logger.error('用户登录失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 用户注册
router.post('/auth/register', async (req, res) => {
    try {
        const { username, password, email } = req.body;
        
        if (!username || !password || !email) {
            return res.status(400).json({ error: '缺少必要参数' });
        }
        
        // 这里应该调用用户服务进行注册，暂时返回模拟数据
        res.json({
            success: true,
            message: '注册成功',
            userId: 1
        });
    } catch (error) {
        logger.error('用户注册失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 获取当前用户信息
router.get('/auth/me', async (req, res) => {
    try {
        // 这里应该从JWT令牌中解析用户信息，暂时返回模拟数据
        res.json({
            id: 1,
            username: 'admin',
            role: 'admin',
            email: 'admin@example.com',
            createdAt: new Date().toISOString()
        });
    } catch (error) {
        logger.error('获取当前用户信息失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 用户登出
router.post('/auth/logout', async (req, res) => {
    try {
        // 这里应该调用用户服务进行登出处理
        res.json({ success: true, message: '登出成功' });
    } catch (error) {
        logger.error('用户登出失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 获取指令历史
router.get('/command/history', async (req, res) => {
    try {
        const { page = 1, pageSize = 10 } = req.query;
        
        // 这里应该调用指令服务获取历史记录，暂时返回模拟数据
        res.json({
            total: 0,
            page: parseInt(page),
            pageSize: parseInt(pageSize),
            data: []
        });
    } catch (error) {
        logger.error('获取指令历史失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 执行历史指令
router.post('/command/execute/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // 这里应该调用指令服务执行历史指令，暂时返回模拟数据
        res.json({
            success: true,
            message: `执行指令 ${id} 成功`,
            result: {}
        });
    } catch (error) {
        logger.error('执行历史指令失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 获取系统状态
router.get('/status', async (req, res) => {
    try {
        res.json({
            status: 'ok',
            timestamp: new Date().toISOString(),
            components: {
                database: 'connected',
                aiService: 'connected',
                analysisEngine: analysisEngine.getStatus(),
                dataCollector: dataCollector.getStatus(),
                aiProvider: aiModule.provider
            },
            features: {
                aiAnalysis: true,
                salesData: true,
                userData: true,
                realtime: true,
                trendAnalysis: true,
                prediction: true,
                multiDimension: true,
                clustering: true,
                nlp: true
            }
        });
    } catch (error) {
        logger.error('获取系统状态失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 获取设置
router.get('/settings', async (req, res) => {
    try {
        // 返回默认设置
        res.json({
            username: 'admin',
            email: 'admin@example.com',
            emailNotifications: true,
            smsNotifications: false,
            pushNotifications: true,
            notificationFrequency: 'daily',
            notificationPreferences: ['sales-alerts', 'inventory-alerts'],
            language: 'zh-CN',
            timezone: 'Asia/Shanghai',
            dateFormat: 'YYYY-MM-DD',
            timeFormat: '24h',
            dataRefreshInterval: 30,
            dataRetentionDays: 30,
            autoSaveAnalysis: true,
            analysisResultLimit: '20',
            aiProvider: 'deepseek',
            aiModel: 'deepseek-reasoner',
            aiApiKey: 'sk-3279911ab18a4edaaf36e9af1438dfb2',
            aiBaseUrl: 'https://api.deepseek.com/v1/chat/completions',
            aiTemperature: 0.7,
            aiMaxTokens: '4000'
        });
    } catch (error) {
        logger.error('获取设置失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 更新设置
router.put('/settings', async (req, res) => {
    try {
        const settings = req.body;
        
        // 如果包含AI设置，更新AI模块
        if (settings.aiApiKey || settings.aiProvider || settings.aiModel) {
            // 更新AI配置
            config.ai.apiKey = settings.aiApiKey || config.ai.apiKey;
            config.ai.provider = settings.aiProvider || config.ai.provider;
            
            // 重新初始化AI客户端
            await aiModule.init(settings.aiModel);
            
            logger.info('AI设置已更新，新模型:', settings.aiModel);
        }
        
        res.json(settings);
    } catch (error) {
        logger.error('更新设置失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 重置设置
router.post('/settings/reset', async (req, res) => {
    try {
        // 返回默认设置
        const defaultSettings = {
            username: 'admin',
            email: 'admin@example.com',
            emailNotifications: true,
            smsNotifications: false,
            pushNotifications: true,
            notificationFrequency: 'daily',
            notificationPreferences: ['sales-alerts', 'inventory-alerts'],
            language: 'zh-CN',
            timezone: 'Asia/Shanghai',
            dateFormat: 'YYYY-MM-DD',
            timeFormat: '24h',
            dataRefreshInterval: 30,
            dataRetentionDays: 30,
            autoSaveAnalysis: true,
            analysisResultLimit: '20',
            aiProvider: 'deepseek',
            aiModel: 'deepseek-reasoner',
            aiApiKey: 'sk-3279911ab18a4edaaf36e9af1438dfb2',
            aiBaseUrl: 'https://api.deepseek.com/v1/chat/completions',
            aiTemperature: 0.7,
            aiMaxTokens: '4000'
        };
        
        // 重置AI设置
        config.ai.apiKey = defaultSettings.aiApiKey;
        config.ai.provider = defaultSettings.aiProvider;
        
        // 重新初始化AI客户端
        await aiModule.init(defaultSettings.aiModel);
        
        res.json(defaultSettings);
    } catch (error) {
        logger.error('重置设置失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 导出设置
router.get('/settings/export', async (req, res) => {
    try {
        // 返回默认设置
        const settings = {
            username: 'admin',
            email: 'admin@example.com',
            emailNotifications: true,
            smsNotifications: false,
            pushNotifications: true,
            notificationFrequency: 'daily',
            notificationPreferences: ['sales-alerts', 'inventory-alerts'],
            language: 'zh-CN',
            timezone: 'Asia/Shanghai',
            dateFormat: 'YYYY-MM-DD',
            timeFormat: '24h',
            dataRefreshInterval: 30,
            dataRetentionDays: 30,
            autoSaveAnalysis: true,
            analysisResultLimit: '20',
            aiProvider: 'deepseek',
            aiModel: 'deepseek-reasoner',
            aiApiKey: 'sk-3279911ab18a4edaaf36e9af1438dfb2',
            aiBaseUrl: 'https://api.deepseek.com/v1/chat/completions',
            aiTemperature: 0.7,
            aiMaxTokens: '4000'
        };
        
        res.json(settings);
    } catch (error) {
        logger.error('导出设置失败:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: 导入设置
router.post('/settings/import', async (req, res) => {
    try {
        const settings = req.body;
        
        // 如果包含AI设置，更新AI模块
        if (settings.aiApiKey || settings.aiProvider || settings.aiModel) {
            // 更新AI配置
            config.ai.apiKey = settings.aiApiKey || config.ai.apiKey;
            config.ai.provider = settings.aiProvider || config.ai.provider;
            
            // 重新初始化AI客户端
            await aiModule.init(settings.aiModel);
        }
        
        res.json(settings);
    } catch (error) {
        logger.error('导入设置失败:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;