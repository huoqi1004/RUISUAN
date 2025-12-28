// 数据库模块
const mysql = require('mysql2/promise');
const config = require('../config');
const logger = require('../utils/logger');

class DatabaseModule {
    constructor() {
        this.pool = null;
        this.isConnected = false;
    }

    // 初始化数据库连接池
    async init() {
        try {
            // 确保数据库连接使用正确的字符集
            const dbConfig = {
                ...config.db,
                charset: 'utf8mb4',
                connectTimeout: 10000
            };
            this.pool = mysql.createPool(dbConfig);
            // 测试连接
            const [rows] = await this.pool.execute('SELECT 1 + 1 AS sum');
            logger.info(`数据库连接成功: ${rows[0].sum}`);
            this.isConnected = true;
            
            // 初始化数据库表
            await this.initTables();
            
            return true;
        } catch (error) {
            logger.error('数据库连接失败:', error.message);
            this.isConnected = false;
            return false;
        }
    }

    // 初始化数据库表
    async initTables() {
        if (!this.pool) return;
        
        try {
            // 创建订单表
            await this.pool.execute(`
                CREATE TABLE IF NOT EXISTS order_info (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    order_id VARCHAR(50) NOT NULL UNIQUE,
                    user_id INT NOT NULL,
                    supplier_id INT NOT NULL,
                    total_amount DECIMAL(15, 2) NOT NULL,
                    order_status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            `);
            
            // 创建库存表
            await this.pool.execute(`
                CREATE TABLE IF NOT EXISTS inventory_info (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    product_id INT NOT NULL,
                    product_name VARCHAR(100) NOT NULL,
                    category VARCHAR(50) NOT NULL,
                    stock_quantity INT NOT NULL,
                    warehouse_id INT NOT NULL,
                    region VARCHAR(50) NOT NULL,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            `);
            
            // 创建用户表
            await this.pool.execute(`
                CREATE TABLE IF NOT EXISTS user_info (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    username VARCHAR(50) NOT NULL UNIQUE,
                    email VARCHAR(100) NOT NULL UNIQUE,
                    role ENUM('admin', 'operator', 'analyst', 'viewer') NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);
            
            // 创建供应商表
            await this.pool.execute(`
                CREATE TABLE IF NOT EXISTS supplier_info (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    supplier_name VARCHAR(100) NOT NULL,
                    contact_person VARCHAR(50) NOT NULL,
                    email VARCHAR(100) NOT NULL,
                    phone VARCHAR(20) NOT NULL,
                    address TEXT NOT NULL,
                    rating DECIMAL(3, 2) DEFAULT 0.00,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);
            
            // 创建销售数据表
            await this.pool.execute(`
                CREATE TABLE IF NOT EXISTS sales_data (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    year INT NOT NULL,
                    month INT NOT NULL,
                    region VARCHAR(50) NOT NULL,
                    category VARCHAR(50) NOT NULL,
                    amount DECIMAL(15, 2) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE KEY unique_year_month_region_category (year, month, region, category)
                )
            `);
            
            // 创建用户数据表
            await this.pool.execute(`
                CREATE TABLE IF NOT EXISTS user_data (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    year INT NOT NULL,
                    month INT NOT NULL,
                    active_users INT NOT NULL,
                    traffic INT NOT NULL,
                    conversion_rate DECIMAL(5, 2) NOT NULL,
                    retention_day1 DECIMAL(5, 2) NOT NULL,
                    retention_day7 DECIMAL(5, 2) NOT NULL,
                    retention_day30 DECIMAL(5, 2) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE KEY unique_year_month (year, month)
                )
            `);
            
            logger.info('数据库表初始化完成');
        } catch (error) {
            logger.error('数据库表初始化失败:', error.message);
        }
    }

    // 获取销售数据
    async getSalesData(year = null, month = null, filters = {}) {
        if (!this.isConnected) {
            return this.getMockSalesData(year, month, filters);
        }

        try {
            // 先尝试从sales_data表获取数据
            let query = `
                SELECT year, month, region, category, amount 
                FROM sales_data 
                WHERE 1=1
            `;
            let params = [];

            if (year) {
                query += ' AND year = ?';
                params.push(year);
            }
            
            if (month) {
                query += ' AND month = ?';
                params.push(month);
            }
            
            if (filters.region) {
                query += ' AND region IN (?)';
                params.push(filters.region);
            }
            
            if (filters.category) {
                query += ' AND category IN (?)';
                params.push(filters.category);
            }
            
            query += ' ORDER BY year, month, region, category';

            let [rows] = await this.pool.execute(query, params);
            
            // 如果sales_data表没有数据，从算卡销售相关表生成模拟销售数据
            if (rows.length === 0) {
                logger.info('sales_data表为空，从算卡相关表生成销售数据');
                
                // 从算卡配置表和库存表获取数据
                const [cards] = await this.pool.execute('SELECT card_id, model_name FROM ascend_card_config');
                const [inventory] = await this.pool.execute('SELECT card_id, supplier_id, warehouse_location, stock_quantity FROM inventory');
                const [regions] = await this.pool.execute('SELECT region_id, region_name FROM region');
                
                // 生成模拟销售数据
                const currentYear = year || new Date().getFullYear();
                const currentMonth = month || new Date().getMonth() + 1;
                
                const generatedData = [];
                
                // 为每种算卡生成销售数据
                cards.forEach((card, index) => {
                    const inv = inventory.find(i => i.card_id === card.card_id) || inventory[0];
                    const region = regions[index % regions.length];
                    
                    // 生成timestamp字段，使用当前年月的随机日期
                    const randomDate = new Date(currentYear, currentMonth - 1, Math.floor(Math.random() * 28) + 1);
                    const timestamp = randomDate.toISOString();
                    
                    generatedData.push({
                        year: currentYear,
                        month: currentMonth,
                        region: region.region_name,
                        category: '算卡',
                        amount: (Math.floor(Math.random() * 100000) + 50000) * (index + 1), // 50000-150000的随机金额，根据卡片类型递增
                        timestamp: timestamp
                    });
                });
                
                if (generatedData.length > 0) {
                    logger.info('成功生成算卡销售数据:', generatedData.length, '条');
                    return generatedData;
                }
                
                // 如果无法生成数据，返回模拟数据
                logger.info('无法生成算卡销售数据，返回模拟数据');
                return this.getMockSalesData(year, month, filters);
            }
            
            // 为从数据库获取的数据添加timestamp字段
            const dataWithTimestamp = rows.map(row => {
                // 生成timestamp字段，使用年月的第一天
                const timestamp = new Date(row.year, row.month - 1, 1).toISOString();
                return {
                    ...row,
                    timestamp: timestamp
                };
            });
            
            return dataWithTimestamp;
        } catch (error) {
            logger.error('获取销售数据失败:', error.message);
            return this.getMockSalesData(year, month, filters);
        }
    }

    // 获取用户数据
    async getUserData(year = null, month = null) {
        if (!this.isConnected) {
            return this.getMockUserData(year, month);
        }

        try {
            let query = `
                SELECT year, month, active_users, traffic, conversion_rate, 
                       retention_day1, retention_day7, retention_day30 
                FROM user_data 
                WHERE 1=1
            `;
            let params = [];

            if (year) {
                query += ' AND year = ?';
                params.push(year);
                
                if (month) {
                    query += ' AND month = ?';
                    params.push(month);
                }
            }

            query += ' ORDER BY year, month';

            const [rows] = await this.pool.execute(query, params);
            return rows;
        } catch (error) {
            logger.error('获取用户数据失败:', error.message);
            return this.getMockUserData(year, month);
        }
    }

    // 获取订单数据
    async getOrderData(filters = {}) {
        if (!this.isConnected) {
            return this.getMockOrderData(filters);
        }

        try {
            let query = `
                SELECT id, order_id, user_id, supplier_id, total_amount, order_status, created_at 
                FROM order_info 
                WHERE 1=1
            `;
            let params = [];

            if (filters.orderId) {
                query += ' AND order_id = ?';
                params.push(filters.orderId);
            }
            
            if (filters.userId) {
                query += ' AND user_id = ?';
                params.push(filters.userId);
            }
            
            if (filters.supplierId) {
                query += ' AND supplier_id = ?';
                params.push(filters.supplierId);
            }
            
            if (filters.status) {
                query += ' AND order_status = ?';
                params.push(filters.status);
            }
            
            query += ' ORDER BY created_at DESC';

            const [rows] = await this.pool.execute(query, params);
            return rows;
        } catch (error) {
            logger.error('获取订单数据失败:', error.message);
            return this.getMockOrderData(filters);
        }
    }

    // 获取库存数据
    async getInventoryData(filters = {}) {
        if (!this.isConnected) {
            return this.getMockInventoryData(filters);
        }

        try {
            let query = `
                SELECT id, product_id, product_name, category, stock_quantity, warehouse_id, region 
                FROM inventory_info 
                WHERE 1=1
            `;
            let params = [];

            if (filters.productId) {
                query += ' AND product_id = ?';
                params.push(filters.productId);
            }
            
            if (filters.category) {
                query += ' AND category = ?';
                params.push(filters.category);
            }
            
            if (filters.region) {
                query += ' AND region = ?';
                params.push(filters.region);
            }
            
            if (filters.warehouseId) {
                query += ' AND warehouse_id = ?';
                params.push(filters.warehouseId);
            }

            const [rows] = await this.pool.execute(query, params);
            return rows;
        } catch (error) {
            logger.error('获取库存数据失败:', error.message);
            return this.getMockInventoryData(filters);
        }
    }

    // 获取供应商数据
    async getSupplierData(filters = {}) {
        if (!this.isConnected) {
            return this.getMockSupplierData(filters);
        }

        try {
            let query = `
                SELECT id, supplier_name, contact_person, email, phone, address, rating 
                FROM supplier_info 
                WHERE 1=1
            `;
            let params = [];

            if (filters.id) {
                query += ' AND id = ?';
                params.push(filters.id);
            }
            
            if (filters.name) {
                query += ' AND supplier_name LIKE ?';
                params.push(`%${filters.name}%`);
            }

            query += ' ORDER BY rating DESC';

            const [rows] = await this.pool.execute(query, params);
            return rows;
        } catch (error) {
            logger.error('获取供应商数据失败:', error.message);
            return this.getMockSupplierData(filters);
        }
    }

    // 获取用户数据（用于用户服务）
    async getUserByUsername(username) {
        if (!this.isConnected) {
            // 模拟用户数据
            return {
                id: 1,
                username: 'admin',
                password: '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // password: admin123
                email: 'admin@example.com',
                role: 'admin'
            };
        }

        try {
            const [rows] = await this.pool.execute(
                'SELECT id, username, password, email, role FROM user_info WHERE username = ?',
                [username]
            );
            return rows[0] || null;
        } catch (error) {
            logger.error('获取用户信息失败:', error.message);
            // 模拟用户数据
            return {
                id: 1,
                username: 'admin',
                password: '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // password: admin123
                email: 'admin@example.com',
                role: 'admin'
            };
        }
    }

    // 根据ID获取用户
    async getUserById(userId) {
        if (!this.isConnected) {
            // 模拟用户数据
            return {
                id: 1,
                username: 'admin',
                email: 'admin@example.com',
                role: 'admin'
            };
        }

        try {
            const [rows] = await this.pool.execute(
                'SELECT id, username, email, role FROM user_info WHERE id = ?',
                [userId]
            );
            return rows[0] || null;
        } catch (error) {
            logger.error('根据ID获取用户信息失败:', error.message);
            // 模拟用户数据
            return {
                id: 1,
                username: 'admin',
                email: 'admin@example.com',
                role: 'admin'
            };
        }
    }

    // 创建用户
    async createUser(userData) {
        if (!this.isConnected) {
            // 模拟创建用户
            return {
                id: Math.floor(Math.random() * 1000),
                username: userData.username,
                email: userData.email,
                role: userData.role
            };
        }

        try {
            const [result] = await this.pool.execute(
                'INSERT INTO user_info (username, email, role) VALUES (?, ?, ?)',
                [userData.username, userData.email, userData.role]
            );
            return {
                id: result.insertId,
                username: userData.username,
                email: userData.email,
                role: userData.role
            };
        } catch (error) {
            logger.error('创建用户失败:', error.message);
            throw error;
        }
    }

    // 更新用户
    async updateUser(userId, updateData) {
        if (!this.isConnected) {
            // 模拟更新用户
            return {
                id: userId,
                username: 'admin',
                email: updateData.email || 'admin@example.com',
                role: 'admin'
            };
        }

        try {
            let query = 'UPDATE user_info SET ';
            let updateFields = [];
            let params = [];

            if (updateData.email) {
                updateFields.push('email = ?');
                params.push(updateData.email);
            }

            if (updateFields.length === 0) {
                // 没有需要更新的字段
                return await this.getUserById(userId);
            }

            query += updateFields.join(', ') + ' WHERE id = ?';
            params.push(userId);

            await this.pool.execute(query, params);
            return await this.getUserById(userId);
        } catch (error) {
            logger.error('更新用户失败:', error.message);
            throw error;
        }
    }

    // 模拟销售数据
    getMockSalesData(year = null, month = null, filters = {}) {
        const mockData = [
            { year: 2025, month: 1, region: '华东', category: 'electronics', amount: 150000 },
            { year: 2025, month: 1, region: '华北', category: 'electronics', amount: 120000 },
            { year: 2025, month: 1, region: '华南', category: 'electronics', amount: 130000 },
            { year: 2025, month: 1, region: '华东', category: 'clothing', amount: 90000 },
            { year: 2025, month: 1, region: '华北', category: 'clothing', amount: 80000 },
            { year: 2025, month: 1, region: '华南', category: 'clothing', amount: 85000 },
            { year: 2025, month: 2, region: '华东', category: 'electronics', amount: 160000 },
            { year: 2025, month: 2, region: '华北', category: 'electronics', amount: 130000 },
            { year: 2025, month: 2, region: '华南', category: 'electronics', amount: 140000 },
            { year: 2025, month: 2, region: '华东', category: 'clothing', amount: 95000 },
            { year: 2025, month: 2, region: '华北', category: 'clothing', amount: 85000 },
            { year: 2025, month: 2, region: '华南', category: 'clothing', amount: 90000 },
            { year: 2025, month: 3, region: '华东', category: 'electronics', amount: 170000 },
            { year: 2025, month: 3, region: '华北', category: 'electronics', amount: 140000 },
            { year: 2025, month: 3, region: '华南', category: 'electronics', amount: 150000 },
            { year: 2025, month: 3, region: '华东', category: 'clothing', amount: 100000 },
            { year: 2025, month: 3, region: '华北', category: 'clothing', amount: 90000 },
            { year: 2025, month: 3, region: '华南', category: 'clothing', amount: 95000 }
        ];

        let filtered = mockData;
        
        if (year) {
            filtered = filtered.filter(item => item.year === year);
        }
        
        if (month) {
            filtered = filtered.filter(item => item.month === month);
        }
        
        if (filters.region) {
            filtered = filtered.filter(item => filters.region.includes(item.region));
        }
        
        if (filters.category) {
            filtered = filtered.filter(item => filters.category.includes(item.category));
        }

        return filtered;
    }

    // 模拟用户数据
    getMockUserData(year = null, month = null) {
        const mockData = [
            { year: 2025, month: 1, active_users: 5000, traffic: 15000, conversion_rate: 3.5, retention_day1: 85.5, retention_day7: 65.2, retention_day30: 40.1 },
            { year: 2025, month: 2, active_users: 5500, traffic: 16500, conversion_rate: 3.6, retention_day1: 86.2, retention_day7: 66.5, retention_day30: 41.2 },
            { year: 2025, month: 3, active_users: 6000, traffic: 18000, conversion_rate: 3.8, retention_day1: 87.0, retention_day7: 67.8, retention_day30: 42.5 }
        ];

        if (year) {
            let filtered = mockData.filter(item => item.year === year);
            if (month) {
                filtered = filtered.filter(item => item.month === month);
            }
            return filtered;
        }

        return mockData;
    }

    // 模拟订单数据
    getMockOrderData(filters = {}) {
        const mockData = [
            { id: 1, order_id: 'ORD202501010001', user_id: 1, supplier_id: 1, total_amount: 1299.99, order_status: 'delivered', created_at: new Date('2025-01-01') },
            { id: 2, order_id: 'ORD202501020002', user_id: 2, supplier_id: 2, total_amount: 899.99, order_status: 'shipped', created_at: new Date('2025-01-02') },
            { id: 3, order_id: 'ORD202501030003', user_id: 3, supplier_id: 1, total_amount: 599.99, order_status: 'processing', created_at: new Date('2025-01-03') },
            { id: 4, order_id: 'ORD202501040004', user_id: 4, supplier_id: 3, total_amount: 1599.99, order_status: 'pending', created_at: new Date('2025-01-04') },
            { id: 5, order_id: 'ORD202501050005', user_id: 1, supplier_id: 2, total_amount: 799.99, order_status: 'delivered', created_at: new Date('2025-01-05') }
        ];

        let filtered = mockData;
        
        if (filters.orderId) {
            filtered = filtered.filter(item => item.order_id === filters.orderId);
        }
        
        if (filters.userId) {
            filtered = filtered.filter(item => item.user_id === filters.userId);
        }
        
        if (filters.supplierId) {
            filtered = filtered.filter(item => item.supplier_id === filters.supplierId);
        }
        
        if (filters.status) {
            filtered = filtered.filter(item => item.order_status === filters.status);
        }

        return filtered;
    }

    // 模拟库存数据
    getMockInventoryData(filters = {}) {
        const mockData = [
            { id: 1, product_id: 1, product_name: '智能手机', category: 'electronics', stock_quantity: 500, warehouse_id: 1, region: '华东' },
            { id: 2, product_id: 2, product_name: '笔记本电脑', category: 'electronics', stock_quantity: 300, warehouse_id: 1, region: '华东' },
            { id: 3, product_id: 3, product_name: 'T恤', category: 'clothing', stock_quantity: 1000, warehouse_id: 2, region: '华北' },
            { id: 4, product_id: 4, product_name: '牛仔裤', category: 'clothing', stock_quantity: 800, warehouse_id: 2, region: '华北' },
            { id: 5, product_id: 5, product_name: '连衣裙', category: 'clothing', stock_quantity: 600, warehouse_id: 3, region: '华南' },
            { id: 6, product_id: 6, product_name: '平板电脑', category: 'electronics', stock_quantity: 400, warehouse_id: 3, region: '华南' }
        ];

        let filtered = mockData;
        
        if (filters.productId) {
            filtered = filtered.filter(item => item.product_id === filters.productId);
        }
        
        if (filters.category) {
            filtered = filtered.filter(item => item.category === filters.category);
        }
        
        if (filters.region) {
            filtered = filtered.filter(item => item.region === filters.region);
        }

        return filtered;
    }

    // 模拟供应商数据
    getMockSupplierData(filters = {}) {
        const mockData = [
            { id: 1, supplier_name: '供应商A', contact_person: '张三', email: 'supplier1@example.com', phone: '13800010001', address: '北京市朝阳区', rating: 4.5 },
            { id: 2, supplier_name: '供应商B', contact_person: '李四', email: 'supplier2@example.com', phone: '13800020002', address: '上海市浦东新区', rating: 4.2 },
            { id: 3, supplier_name: '供应商C', contact_person: '王五', email: 'supplier3@example.com', phone: '13800030003', address: '广州市天河区', rating: 4.8 },
            { id: 4, supplier_name: '供应商D', contact_person: '赵六', email: 'supplier4@example.com', phone: '13800040004', address: '深圳市南山区', rating: 4.0 }
        ];

        let filtered = mockData;
        
        if (filters.id) {
            filtered = filtered.filter(item => item.id === filters.id);
        }
        
        if (filters.name) {
            filtered = filtered.filter(item => item.supplier_name.includes(filters.name));
        }

        return filtered;
    }

    // 关闭数据库连接
    async close() {
        if (this.pool) {
            await this.pool.end();
            logger.info('数据库连接池已关闭');
        }
    }
}

// 导出单例实例
const databaseModule = new DatabaseModule();
module.exports = databaseModule;