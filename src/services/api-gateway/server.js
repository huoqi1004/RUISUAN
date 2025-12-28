// API网关服务
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const jwt = require('jsonwebtoken');
const config = require('../../config');
const logger = require('../../utils/logger');

const app = express();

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
    res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'api-gateway' });
});

// JWT验证中间件
const authenticateToken = (req, res, next) => {
    // 不需要认证的路径
    const publicPaths = [
        '/api/users/login',
        '/api/users/register',
        '/health'
    ];
    
    if (publicPaths.some(path => req.path.startsWith(path))) {
        return next();
    }
    
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: '未提供身份验证令牌' });
    }
    
    try {
        const decoded = jwt.verify(token, config.security.jwt.secret);
        req.user = decoded;
        next();
    } catch (err) {
        logger.error('JWT验证失败:', err.message);
        return res.status(401).json({ error: '无效的身份验证令牌' });
    }
};

// 角色授权中间件
const authorizeRole = (requiredRoles) => {
    return (req, res, next) => {
        // 不需要授权的路径
        const publicPaths = [
            '/api/users/login',
            '/api/users/register',
            '/health'
        ];
        
        if (publicPaths.some(path => req.path.startsWith(path))) {
            return next();
        }
        
        if (!req.user || !req.user.role) {
            return res.status(401).json({ error: '未授权访问' });
        }
        
        // 管理员拥有所有权限
        if (req.user.role === 'admin') {
            return next();
        }
        
        // 检查用户角色是否在允许的角色列表中
        if (!requiredRoles.includes(req.user.role)) {
            logger.error(`权限不足: 用户 ${req.user.username} 角色 ${req.user.role} 尝试访问 ${req.path}`);
            return res.status(403).json({ error: '权限不足' });
        }
        
        next();
    };
};

// API路由权限配置
const apiPermissions = {
    '/api/analyze': ['admin', 'analyst', 'operator'],
    '/api/nlp': ['admin', 'analyst', 'operator', 'viewer'],
    '/api/data': ['admin', 'analyst', 'operator'],
    '/api/users': ['admin'],
    '/api/visualization': ['admin', 'analyst', 'operator', 'viewer']
};

// 应用认证和授权中间件
app.use(authenticateToken);
app.use((req, res, next) => {
    // 检查每个API路由的权限
    for (const [path, roles] of Object.entries(apiPermissions)) {
        if (req.path.startsWith(path)) {
            return authorizeRole(roles)(req, res, next);
        }
    }
    next();
});

// 服务路由配置
const serviceRoutes = {
    '/api/analyze': 'http://localhost:3002', // 分析引擎服务
    '/api/nlp': 'http://localhost:3003', // NLP服务
    '/api/data': 'http://localhost:3004', // 数据服务
    '/api/users': 'http://localhost:3005', // 用户服务
    '/api/visualization': 'http://localhost:3006' // 可视化服务
};

// 配置服务代理
Object.entries(serviceRoutes).forEach(([path, target]) => {
    app.use(path, createProxyMiddleware({
        target,
        changeOrigin: true,
        pathRewrite: (path, req) => {
            logger.info(`API网关转发请求: ${path} -> ${target}${path} (用户: ${req.user?.username}, 角色: ${req.user?.role})`);
            return path;
        },
        onError: (err, req, res) => {
            logger.error(`API网关代理错误: ${err.message}`);
            res.status(503).json({ error: '服务暂时不可用', message: err.message });
        },
        headers: {
            'X-User-ID': (req) => req.user?.userId,
            'X-Username': (req) => req.user?.username,
            'X-Role': (req) => req.user?.role
        }
    }));
});

// 404处理
app.use((req, res) => {
    res.status(404).json({ error: '未找到请求的资源' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    logger.error('API网关错误:', err);
    res.status(500).json({ error: '服务器内部错误', message: err.message });
});

// 启动服务器
const PORT = config.server.port || 3000;
app.listen(PORT, () => {
    logger.info(`API网关服务正在运行，端口: ${PORT}`);
    logger.info('服务路由配置:');
    Object.entries(serviceRoutes).forEach(([path, target]) => {
        logger.info(`  ${path} -> ${target}`);
    });
});

// 优雅关闭
process.on('SIGINT', () => {
    logger.info('正在关闭API网关服务...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    logger.info('正在关闭API网关服务...');
    process.exit(0);
});
