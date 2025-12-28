// 验证销售数据脚本
const mysql = require('mysql2/promise');
const config = require('./src/config');

async function main() {
    const pool = mysql.createPool(config.db);
    try {
        // 检查每个区域和品类是否都有数据
        const [regionResult] = await pool.execute('SELECT DISTINCT region FROM sales_data');
        console.log('覆盖的区域:', regionResult.map(r => r.region));
        
        const [categoryResult] = await pool.execute('SELECT DISTINCT category FROM sales_data');
        console.log('覆盖的品类:', categoryResult.map(c => c.category));
        
        // 检查上海地区算卡的销售数据
        const [shanghaiData] = await pool.execute('SELECT * FROM sales_data WHERE region = ? AND category = ? ORDER BY created_at DESC LIMIT 5', ['上海', '算卡']);
        console.log('上海地区算卡销售数据:', shanghaiData);
        
        // 检查数据覆盖的天数
        const [daysResult] = await pool.execute('SELECT MIN(created_at) as min_date, MAX(created_at) as max_date FROM sales_data');
        console.log('数据时间范围:', {
            min: daysResult[0].min_date,
            max: daysResult[0].max_date
        });
        
    } catch (error) {
        console.error('获取销售数据失败:', error.message);
    } finally {
        await pool.end();
    }
}

main().catch(console.error);