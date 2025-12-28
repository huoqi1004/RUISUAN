// 配置管理模块

// 从环境变量加载配置，默认值作为回退
const config = {
    // 服务器配置
    server: {
        port: process.env.PORT || 3000,
        host: process.env.HOST || '0.0.0.0'
    },
    // 数据库配置
    db: {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'root',
        database: process.env.DB_NAME || '算卡销售数据',
        connectionLimit: process.env.DB_CONNECTION_LIMIT || 10,
        port: process.env.DB_PORT || 3306
    },
    // 数据采集配置
    dataCollection: {
        canal: {
            host: process.env.CANAL_HOST || 'localhost',
            port: process.env.CANAL_PORT || 11111,
            destination: process.env.CANAL_DESTINATION || 'example',
            username: process.env.CANAL_USERNAME || '',
            password: process.env.CANAL_PASSWORD || ''
        },
        batchSize: process.env.DATA_COLLECTION_BATCH_SIZE || 100,
        retryAttempts: process.env.DATA_COLLECTION_RETRY_ATTEMPTS || 3
    },
    // 消息队列配置
    kafka: {
        brokers: process.env.KAFKA_BROKERS || 'localhost:9092',
        topic: process.env.KAFKA_TOPIC || 'realtime_data',
        groupId: process.env.KAFKA_GROUP_ID || 'chatbi_group'
    },
    // 分析引擎配置
    analysisEngine: {
        flink: {
            jobManagerUrl: process.env.FLINK_JOBMANAGER_URL || 'localhost:8081',
            checkpointInterval: process.env.FLINK_CHECKPOINT_INTERVAL || 60000
        },
        spark: {
            masterUrl: process.env.SPARK_MASTER_URL || 'local[*]',
            batchInterval: process.env.SPARK_BATCH_INTERVAL || 300000
        },
        algorithms: {
            trendAnalysis: {
                enabled: process.env.TREND_ANALYSIS_ENABLED || true,
                model: process.env.TREND_ANALYSIS_MODEL || 'prophet'
            },
            prediction: {
                enabled: process.env.PREDICTION_ENABLED || true,
                model: process.env.PREDICTION_MODEL || 'sarimax'
            },
            multiDimension: {
                enabled: process.env.MULTI_DIMENSION_ENABLED || true,
                method: process.env.MULTI_DIMENSION_METHOD || 'anova'
            },
            clustering: {
                enabled: process.env.CLUSTERING_ENABLED || true,
                algorithm: process.env.CLUSTERING_ALGORITHM || 'kmeans'
            }
        }
    },
    // 可视化服务配置
    visualization: {
        echarts: {
            theme: process.env.ECHARTS_THEME || 'default'
        },
        websocket: {
            port: process.env.WEBSOCKET_PORT || 3001,
            path: process.env.WEBSOCKET_PATH || '/ws'
        },
        refreshInterval: process.env.VISUALIZATION_REFRESH_INTERVAL || 5000
    },
    // NLP服务配置
    nlp: {
        provider: process.env.NLP_PROVIDER || 'deepseek',
        apiKey: process.env.NLP_API_KEY || process.env.AI_API_KEY || 'sk-3279911ab18a4edaaf36e9af1438dfb2',
        endpoint: process.env.NLP_ENDPOINT || 'https://api.deepseek.com/v1/chat/completions',
        timeout: process.env.NLP_TIMEOUT || 30000,
        accuracyThreshold: process.env.NLP_ACCURACY_THRESHOLD || 0.9
    },
    // AI配置（支持DeepSeek和OpenAI）
    ai: {
        provider: process.env.AI_PROVIDER || 'deepseek',
        apiKey: process.env.AI_API_KEY || 'sk-3279911ab18a4edaaf36e9af1438dfb2',
        // DeepSeek API配置
        deepseek: {
            apiKey: process.env.DEEPSEEK_API_KEY || 'sk-3279911ab18a4edaaf36e9af1438dfb2',
            apiBase: process.env.DEEPSEEK_API_BASE || 'https://api.deepseek.com/v1'
        },
        // OpenAI配置
        openai: {
            apiKey: process.env.OPENAI_API_KEY || '',
            apiBase: process.env.OPENAI_API_BASE || 'https://api.openai.com/v1'
        }
    },
    // 缓存配置
    cache: {
        redis: {
            host: process.env.REDIS_HOST || 'localhost',
            port: process.env.REDIS_PORT || 6379,
            password: process.env.REDIS_PASSWORD || '',
            db: process.env.REDIS_DB || 0
        },
        ttl: process.env.CACHE_TTL || 3600, // 默认缓存1小时
        enabled: process.env.CACHE_ENABLED || true
    },
    // 存储配置
    storage: {
        elasticsearch: {
            host: process.env.ELASTICSEARCH_HOST || 'localhost:9200',
            indexPrefix: process.env.ELASTICSEARCH_INDEX_PREFIX || 'chatbi_',
            username: process.env.ELASTICSEARCH_USERNAME || '',
            password: process.env.ELASTICSEARCH_PASSWORD || ''
        }
    },
    // 日志配置
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        format: process.env.LOG_FORMAT || 'json',
        filePath: process.env.LOG_FILE_PATH || './logs/app.log',
        maxSize: process.env.LOG_MAX_SIZE || '10m',
        maxFiles: process.env.LOG_MAX_FILES || 5
    },
    // 安全配置
    security: {
        jwt: {
            secret: process.env.JWT_SECRET || 'your-secret-key-change-me-in-production',
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        },
        cors: {
            origin: process.env.CORS_ORIGIN || '*',
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization']
        },
        rateLimit: {
            windowMs: process.env.RATE_LIMIT_WINDOW || 900000, // 15分钟
            max: process.env.RATE_LIMIT_MAX || 100, // 每窗口最大请求数
            enabled: process.env.RATE_LIMIT_ENABLED || true
        },
        ipWhitelist: process.env.IP_WHITELIST ? process.env.IP_WHITELIST.split(',') : [],
        encryption: {
            algorithm: process.env.ENCRYPTION_ALGORITHM || 'aes-256-cbc',
            key: process.env.ENCRYPTION_KEY || 'your-encryption-key-change-me'
        }
    },
    // 前端配置
    frontend: {
        apiUrl: process.env.FRONTEND_API_URL || 'http://localhost:3000/api',
        websocketUrl: process.env.FRONTEND_WEBSOCKET_URL || 'ws://localhost:3001/ws',
        theme: process.env.FRONTEND_THEME || 'light',
        locale: process.env.FRONTEND_LOCALE || 'zh-CN'
    }
};

module.exports = config;