// 用户服务
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config');
const logger = require('../../utils/logger');
const databaseModule = require('../../modules/database');

const app = express();
const PORT = 3005;

// 配置CORS
app.use(cors(config.security.cors));

// 解析JSON请求体
app.use(express.json());

// 健康检查路由
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'user-service' });
});

// JWT验证中间件
const authenticateToken = (req, res, next) => {
    // 不需要认证的路径
    const publicPaths = ['/api/users/login', '/api/users/register', '/health'];
    
    if (publicPaths.some(path => req.path.startsWith(path))) {
        return next();
    }
    
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, error: '未提供身份验证令牌' });
    }
    
    try {
        const decoded = jwt.verify(token, config.security.jwt.secret);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, error: '无效的身份验证令牌' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, error: '身份验证令牌已过期' });
        }
        next(error);
    }
};

// 权限验证中间件
const requireRole = (requiredRole) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(401).json({ success: false, error: '未授权访问' });
        }
        
        // 管理员拥有所有权限
        if (req.user.role === 'admin') {
            return next();
        }
        
        // 检查用户角色是否在允许的角色列表中
        if (req.user.role !== requiredRole) {
            return res.status(403).json({ success: false, error: '权限不足' });
        }
        
        next();
    };
};

// 应用中间件
app.use(authenticateToken);

// 用户登录路由
app.post('/api/users/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await databaseModule.getUserByUsername(username);
        
        if (!user) {
            return res.status(401).json({ success: false, error: '用户名或密码错误' });
        }
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ success: false, error: '用户名或密码错误' });
        }
        
        // 生成JWT令牌
        const token = jwt.sign(
            { userId: user.id, username: user.username, role: user.role },
            config.security.jwt.secret,
            { expiresIn: config.security.jwt.expiresIn }
        );
        
        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                email: user.email
            },
            timestamp: new Date().toISOString()
        });
        
        logger.info(`用户登录成功: ${username} (角色: ${user.role})`);
    } catch (error) {
        logger.error('用户登录失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 用户注册路由
app.post('/api/users/register', async (req, res) => {
    try {
        const { username, password, email, role = 'viewer' } = req.body;
        
        // 检查用户名是否已存在
        const existingUser = await databaseModule.getUserByUsername(username);
        if (existingUser) {
            return res.status(400).json({ success: false, error: '用户名已存在' });
        }
        
        // 加密密码
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // 创建新用户
        const newUser = await databaseModule.createUser({
            username,
            password: hashedPassword,
            email,
            role
        });
        
        res.json({
            success: true,
            user: {
                id: newUser.id,
                username: newUser.username,
                role: newUser.role,
                email: newUser.email
            },
            timestamp: new Date().toISOString()
        });
        
        logger.info(`用户注册成功: ${username} (角色: ${role})`);
    } catch (error) {
        logger.error('用户注册失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 获取用户信息路由
app.get('/api/users/me', async (req, res) => {
    try {
        const user = await databaseModule.getUserById(req.user.userId);
        
        if (!user) {
            return res.status(404).json({ success: false, error: '用户不存在' });
        }
        
        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                email: user.email
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('获取用户信息失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 更新用户信息路由
app.put('/api/users/me', async (req, res) => {
    try {
        const { email } = req.body;
        
        const updatedUser = await databaseModule.updateUser(req.user.userId, { email });
        
        res.json({
            success: true,
            user: {
                id: updatedUser.id,
                username: updatedUser.username,
                role: updatedUser.role,
                email: updatedUser.email
            },
            timestamp: new Date().toISOString()
        });
        
        logger.info(`用户信息更新成功: ${req.user.username}`);
    } catch (error) {
        logger.error('更新用户信息失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 管理员功能：获取所有用户列表
app.get('/api/users', requireRole('admin'), async (req, res) => {
    try {
        // 这里应该添加获取所有用户的数据库查询
        res.json({
            success: true,
            users: [
                { id: 1, username: 'admin', role: 'admin', email: 'admin@example.com' },
                { id: 2, username: 'analyst', role: 'analyst', email: 'analyst@example.com' },
                { id: 3, username: 'operator', role: 'operator', email: 'operator@example.com' },
                { id: 4, username: 'viewer', role: 'viewer', email: 'viewer@example.com' }
            ],
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('获取用户列表失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 管理员功能：更新用户角色
app.put('/api/users/:userId/role', requireRole('admin'), async (req, res) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;
        
        // 验证角色是否有效
        const validRoles = ['admin', 'analyst', 'operator', 'viewer'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ success: false, error: '无效的角色' });
        }
        
        // 这里应该添加更新用户角色的数据库查询
        res.json({
            success: true,
            message: `用户角色已更新为 ${role}`,
            timestamp: new Date().toISOString()
        });
        
        logger.info(`用户角色更新成功: 用户ID ${userId} -> 角色 ${role}`);
    } catch (error) {
        logger.error('更新用户角色失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 管理员功能：删除用户
app.delete('/api/users/:userId', requireRole('admin'), async (req, res) => {
    try {
        const { userId } = req.params;
        
        // 这里应该添加删除用户的数据库查询
        res.json({
            success: true,
            message: '用户已删除',
            timestamp: new Date().toISOString()
        });
        
        logger.info(`用户删除成功: 用户ID ${userId}`);
    } catch (error) {
        logger.error('删除用户失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 404处理
app.use((req, res) => {
    res.status(404).json({ error: '未找到请求的资源' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    logger.error('用户服务错误:', err);
    res.status(500).json({ error: '服务器内部错误', message: err.message });
});

// 初始化用户服务
async function init() {
    try {
        await databaseModule.init();
        logger.info('用户服务初始化成功');
        
        // 启动服务器
        app.listen(PORT, () => {
            logger.info(`用户服务正在运行，端口: ${PORT}`);
        });
    } catch (error) {
        logger.error('初始化用户服务失败:', error);
        process.exit(1);
    }
}

// 优雅关闭
process.on('SIGINT', async () => {
    logger.info('正在关闭用户服务...');
    try {
        await databaseModule.close();
        logger.info('用户服务已成功关闭');
        process.exit(0);
    } catch (error) {
        logger.error('关闭用户服务失败:', error);
        process.exit(1);
    }
});

process.on('SIGTERM', async () => {
    logger.info('正在关闭用户服务...');
    try {
        await databaseModule.close();
        logger.info('用户服务已成功关闭');
        process.exit(0);
    } catch (error) {
        logger.error('关闭用户服务失败:', error);
        process.exit(1);
    }
});

// 启动服务
init();
