// 数据服务
const express = require('express');
const cors = require('cors');
const config = require('../../config');
const logger = require('../../utils/logger');
const databaseModule = require('../../modules/database');
const dataCollector = require('../../modules/dataCollector');
const cacheModule = require('../../modules/cache');

const app = express();
const PORT = 3004;

// 配置CORS
app.use(cors(config.security.cors));

// 解析JSON请求体
app.use(express.json());

// 健康检查路由
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'data-service' });
});

// 销售数据查询路由 - 添加缓存
app.get('/api/data/sales', async (req, res) => {
    try {
        const { limit = 100, offset = 0, filters = '{}' } = req.query;
        const parsedFilters = JSON.parse(filters);
        const cacheKey = cacheModule.generateKey('sales-data', { limit, offset, filters: parsedFilters });

        // 尝试从缓存获取数据
        const cachedData = await cacheModule.get(cacheKey);
        if (cachedData) {
            return res.json({
                success: true,
                data: cachedData,
                timestamp: new Date().toISOString(),
                fromCache: true
            });
        }

        // 缓存未命中，从数据库获取
        const salesData = await databaseModule.getSalesData(parseInt(limit), parseInt(offset), parsedFilters);
        
        // 将数据存入缓存，设置较短的TTL（10分钟）
        await cacheModule.set(cacheKey, salesData, 600);
        
        res.json({
            success: true,
            data: salesData,
            timestamp: new Date().toISOString(),
            fromCache: false
        });
    } catch (error) {
        logger.error('获取销售数据失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 库存数据查询路由 - 添加缓存
app.get('/api/data/inventory', async (req, res) => {
    try {
        const { limit = 100, offset = 0, filters = '{}' } = req.query;
        const parsedFilters = JSON.parse(filters);
        const cacheKey = cacheModule.generateKey('inventory-data', { limit, offset, filters: parsedFilters });

        // 尝试从缓存获取数据
        const cachedData = await cacheModule.get(cacheKey);
        if (cachedData) {
            return res.json({
                success: true,
                data: cachedData,
                timestamp: new Date().toISOString(),
                fromCache: true
            });
        }

        // 缓存未命中，从数据库获取
        const inventoryData = await databaseModule.getInventoryData(parseInt(limit), parseInt(offset), parsedFilters);
        
        // 将数据存入缓存，设置较短的TTL（5分钟）
        await cacheModule.set(cacheKey, inventoryData, 300);
        
        res.json({
            success: true,
            data: inventoryData,
            timestamp: new Date().toISOString(),
            fromCache: false
        });
    } catch (error) {
        logger.error('获取库存数据失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 用户数据查询路由 - 添加缓存
app.get('/api/data/users', async (req, res) => {
    try {
        const { limit = 100, offset = 0, filters = '{}' } = req.query;
        const parsedFilters = JSON.parse(filters);
        const cacheKey = cacheModule.generateKey('user-data', { limit, offset, filters: parsedFilters });

        // 尝试从缓存获取数据
        const cachedData = await cacheModule.get(cacheKey);
        if (cachedData) {
            return res.json({
                success: true,
                data: cachedData,
                timestamp: new Date().toISOString(),
                fromCache: true
            });
        }

        // 缓存未命中，从数据库获取
        const userData = await databaseModule.getUserData(parseInt(limit), parseInt(offset), parsedFilters);
        
        // 将数据存入缓存，设置较长的TTL（30分钟）
        await cacheModule.set(cacheKey, userData, 1800);
        
        res.json({
            success: true,
            data: userData,
            timestamp: new Date().toISOString(),
            fromCache: false
        });
    } catch (error) {
        logger.error('获取用户数据失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 供应商数据查询路由 - 添加缓存
app.get('/api/data/suppliers', async (req, res) => {
    try {
        const { limit = 100, offset = 0, filters = '{}' } = req.query;
        const parsedFilters = JSON.parse(filters);
        const cacheKey = cacheModule.generateKey('supplier-data', { limit, offset, filters: parsedFilters });

        // 尝试从缓存获取数据
        const cachedData = await cacheModule.get(cacheKey);
        if (cachedData) {
            return res.json({
                success: true,
                data: cachedData,
                timestamp: new Date().toISOString(),
                fromCache: true
            });
        }

        // 缓存未命中，从数据库获取
        const supplierData = await databaseModule.getSupplierData(parseInt(limit), parseInt(offset), parsedFilters);
        
        // 将数据存入缓存，设置较长的TTL（1小时）
        await cacheModule.set(cacheKey, supplierData, 3600);
        
        res.json({
            success: true,
            data: supplierData,
            timestamp: new Date().toISOString(),
            fromCache: false
        });
    } catch (error) {
        logger.error('获取供应商数据失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 数据采集状态路由
app.get('/api/data/collection/status', async (req, res) => {
    try {
        const status = dataCollector.getStatus();
        res.json({
            success: true,
            status,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('获取数据采集状态失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 404处理
app.use((req, res) => {
    res.status(404).json({ error: '未找到请求的资源' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    logger.error('数据服务错误:', err);
    res.status(500).json({ error: '服务器内部错误', message: err.message });
});

// 初始化数据服务
async function init() {
    try {
        await databaseModule.init();
        await dataCollector.start();
        await cacheModule.init();
        logger.info('数据服务初始化成功');
        
        // 启动服务器
        app.listen(PORT, () => {
            logger.info(`数据服务正在运行，端口: ${PORT}`);
        });
    } catch (error) {
        logger.error('初始化数据服务失败:', error);
        process.exit(1);
    }
}

// 优雅关闭
process.on('SIGINT', async () => {
    logger.info('正在关闭数据服务...');
    try {
        await dataCollector.stop();
        await databaseModule.close();
        await cacheModule.close();
        logger.info('数据服务已成功关闭');
        process.exit(0);
    } catch (error) {
        logger.error('关闭数据服务失败:', error);
        process.exit(1);
    }
});

process.on('SIGTERM', async () => {
    logger.info('正在关闭数据服务...');
    try {
        await dataCollector.stop();
        await databaseModule.close();
        await cacheModule.close();
        logger.info('数据服务已成功关闭');
        process.exit(0);
    } catch (error) {
        logger.error('关闭数据服务失败:', error);
        process.exit(1);
    }
});

// 启动服务
init();
