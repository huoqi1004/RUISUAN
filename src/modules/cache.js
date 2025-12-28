// Redis缓存模块
const Redis = require('ioredis');
const config = require('../config');
const logger = require('../utils/logger');

class CacheModule {
    constructor() {
        this.client = null;
        this.isConnected = false;
        this.config = config.cache;
    }

    // 初始化Redis连接
    async init() {
        if (this.isConnected) {
            return;
        }

        try {
            if (!this.config.enabled) {
                logger.info('Redis缓存已禁用');
                return;
            }

            // 创建Redis客户端
            this.client = new Redis({
                host: this.config.redis.host,
                port: this.config.redis.port,
                password: this.config.redis.password,
                db: this.config.redis.db,
                reconnectOnError: (err) => {
                    logger.error('Redis重连错误:', err.message);
                    return 2;
                },
                maxRetriesPerRequest: 3
            });

            // 连接事件
            this.client.on('connect', () => {
                logger.info('Redis连接成功');
                this.isConnected = true;
            });

            // 错误事件
            this.client.on('error', (err) => {
                logger.error('Redis连接错误:', err.message);
                this.isConnected = false;
            });

            // 重连事件
            this.client.on('reconnecting', () => {
                logger.info('Redis正在重连...');
            });

            // 连接关闭事件
            this.client.on('end', () => {
                logger.info('Redis连接已关闭');
                this.isConnected = false;
            });

            logger.info('Redis缓存初始化成功');
        } catch (error) {
            logger.error('初始化Redis缓存失败:', error.message);
            this.isConnected = false;
        }
    }

    // 设置缓存
    async set(key, value, ttl = this.config.ttl) {
        if (!this.isConnected || !this.config.enabled) {
            return;
        }

        try {
            const serializedValue = JSON.stringify(value);
            await this.client.set(key, serializedValue, { EX: ttl });
            logger.debug(`缓存设置成功: ${key}`);
        } catch (error) {
            logger.error(`设置缓存失败 (${key}):`, error.message);
        }
    }

    // 获取缓存
    async get(key) {
        if (!this.isConnected || !this.config.enabled) {
            return null;
        }

        try {
            const value = await this.client.get(key);
            if (value) {
                logger.debug(`缓存获取成功: ${key}`);
                return JSON.parse(value);
            }
            return null;
        } catch (error) {
            logger.error(`获取缓存失败 (${key}):`, error.message);
            return null;
        }
    }

    // 删除缓存
    async del(key) {
        if (!this.isConnected || !this.config.enabled) {
            return;
        }

        try {
            await this.client.del(key);
            logger.debug(`缓存删除成功: ${key}`);
        } catch (error) {
            logger.error(`删除缓存失败 (${key}):`, error.message);
        }
    }

    // 清除所有缓存
    async flushAll() {
        if (!this.isConnected || !this.config.enabled) {
            return;
        }

        try {
            await this.client.flushAll();
            logger.info('所有缓存已清除');
        } catch (error) {
            logger.error('清除所有缓存失败:', error.message);
        }
    }

    // 关闭Redis连接
    async close() {
        if (this.client && this.isConnected) {
            try {
                await this.client.quit();
                logger.info('Redis连接已关闭');
                this.isConnected = false;
            } catch (error) {
                logger.error('关闭Redis连接失败:', error.message);
            }
        }
    }

    // 生成缓存键
    generateKey(prefix, params) {
        const paramsString = JSON.stringify(params);
        return `${prefix}:${Buffer.from(paramsString).toString('base64')}`;
    }
}

// 导出单例实例
const cacheModule = new CacheModule();
module.exports = cacheModule;