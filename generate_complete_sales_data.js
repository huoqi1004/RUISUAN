// 生成完整的销售数据脚本，覆盖12月每一天
const mysql = require('mysql2/promise');
const config = require('./src/config');

// 销售数据配置
const SALES_CONFIG = {
    year: 2025,
    month: 12,
    regions: ['北京', '上海', '广东', '浙江', '江苏'],
    categories: ['算卡', '流量包', '会员服务', '硬件设备'],
    days: 31, // 12月的天数
    minAmount: 50000,
    maxAmount: 500000
};

// 生成随机销售金额
const generateAmount = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

// 生成完整的销售数据，覆盖12月每一天
const generateCompleteSalesData = () => {
    const salesData = [];
    
    // 为每个区域、每个品类、每一天生成销售数据
    SALES_CONFIG.regions.forEach(region => {
        SALES_CONFIG.categories.forEach(category => {
            // 根据区域和品类设置不同的销售金额范围
            let regionMin = SALES_CONFIG.minAmount;
            let regionMax = SALES_CONFIG.maxAmount;
            
            // 上海和广东作为主要销售区域，金额范围更高
            if (region === '上海') {
                regionMin = 200000;
                regionMax = 800000;
            } else if (region === '广东') {
                regionMin = 150000;
                regionMax = 600000;
            } else if (region === '浙江' || region === '江苏') {
                regionMin = 100000;
                regionMax = 400000;
            }
            
            // 算卡作为主要品类，金额范围更高
            if (category === '算卡') {
                regionMin = Math.max(regionMin, 150000);
                regionMax = Math.max(regionMax, 700000);
            }
            
            // 生成每天的销售数据
            for (let day = 1; day <= SALES_CONFIG.days; day++) {
                // 周末销售金额更高
                const isWeekend = new Date(SALES_CONFIG.year, SALES_CONFIG.month - 1, day).getDay() === 0 || 
                                new Date(SALES_CONFIG.year, SALES_CONFIG.month - 1, day).getDay() === 6;
                
                const amount = generateAmount(
                    isWeekend ? Math.max(regionMin, regionMin * 1.5) : regionMin,
                    isWeekend ? Math.max(regionMax, regionMax * 1.5) : regionMax
                );
                
                // 生成具体的日期对象
                const saleDate = new Date(SALES_CONFIG.year, SALES_CONFIG.month - 1, day);
                
                salesData.push({
                    year: SALES_CONFIG.year,
                    month: SALES_CONFIG.month,
                    day: day,
                    region: region,
                    category: category,
                    amount: amount,
                    saleDate: saleDate
                });
            }
        });
    });
    
    return salesData;
};

// 按年、月、地区、品类分组，计算每个月的总销售额
const groupSalesData = (salesData) => {
    const groupedData = {};
    
    salesData.forEach(data => {
        const key = `${data.year}-${data.month}-${data.region}-${data.category}`;
        if (!groupedData[key]) {
            groupedData[key] = {
                year: data.year,
                month: data.month,
                region: data.region,
                category: data.category,
                amount: 0,
                days: []
            };
        }
        groupedData[key].amount += data.amount;
        groupedData[key].days.push(data.day);
    });
    
    return Object.values(groupedData);
};

// 插入销售数据到数据库
const insertSalesData = async (salesData) => {
    const pool = mysql.createPool(config.db);
    
    try {
        // 清空现有数据
        await pool.execute('DELETE FROM sales_data');
        console.log('已清空现有销售数据');
        
        // 按年、月、地区、品类分组
        const groupedSalesData = groupSalesData(salesData);
        console.log(`分组后的数据条数: ${groupedSalesData.length}`);
        
        // 开始事务
        const connection = await pool.getConnection();
        await connection.beginTransaction();
        
        console.log('开始插入完整销售数据...');
        
        // 批量插入销售数据
        const insertQuery = `
            INSERT INTO sales_data (year, month, region, category, amount) 
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE amount = VALUES(amount)
        `;
        
        // 分批次插入，每批次插入100条
        for (let i = 0; i < groupedSalesData.length; i += 100) {
            const batch = groupedSalesData.slice(i, i + 100);
            
            // 使用循环插入
            for (const data of batch) {
                await connection.execute(insertQuery, [
                    data.year,
                    data.month,
                    data.region,
                    data.category,
                    data.amount
                ]);
            }
            
            console.log(`已插入 ${Math.min(i + 100, groupedSalesData.length)} / ${groupedSalesData.length} 条数据`);
        }
        
        // 提交事务
        await connection.commit();
        connection.release();
        
        console.log(`成功插入 ${groupedSalesData.length} 条销售数据`);
        return true;
    } catch (error) {
        console.error('插入销售数据失败:', error.message);
        // 回滚事务
        await pool.execute('ROLLBACK');
        return false;
    } finally {
        await pool.end();
    }
};

// 主函数
const main = async () => {
    console.log('开始生成完整销售数据...');
    const salesData = generateCompleteSalesData();
    console.log(`生成了 ${salesData.length} 条销售数据`);
    
    console.log('销售数据示例:', salesData.slice(0, 5));
    
    await insertSalesData(salesData);
};

main().catch(console.error);