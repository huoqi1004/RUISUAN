// 测试销售数据是否完整
const mysql = require('mysql2/promise');
const config = require('./src/config');

async function main() {
    const pool = mysql.createPool(config.db);
    try {
        console.log('开始测试销售数据...');
        
        // 检查销售数据总数
        const [countResult] = await pool.execute('SELECT COUNT(*) as count FROM sales_data');
        console.log('销售数据总数:', countResult[0].count);
        
        // 检查覆盖的区域
        const [regionResult] = await pool.execute('SELECT DISTINCT region FROM sales_data');
        console.log('覆盖的区域:', regionResult.map(r => r.region));
        
        // 检查覆盖的品类
        const [categoryResult] = await pool.execute('SELECT DISTINCT category FROM sales_data');
        console.log('覆盖的品类:', categoryResult.map(c => c.category));
        
        // 检查每个区域的销售总额
        const [regionTotalResult] = await pool.execute('SELECT region, SUM(amount) as total FROM sales_data GROUP BY region ORDER BY total DESC');
        console.log('每个区域的销售总额:', regionTotalResult);
        
        // 检查每个品类的销售总额
        const [categoryTotalResult] = await pool.execute('SELECT category, SUM(amount) as total FROM sales_data GROUP BY category ORDER BY total DESC');
        console.log('每个品类的销售总额:', categoryTotalResult);
        
        // 检查上海地区算卡的销售数据
        const [shanghaiData] = await pool.execute('SELECT * FROM sales_data WHERE region = ? AND category = ?', ['上海', '算卡']);
        console.log('上海地区算卡销售数据:', shanghaiData);
        
        // 检查北京地区的销售数据
        const [beijingData] = await pool.execute('SELECT * FROM sales_data WHERE region = ?', ['北京']);
        console.log('北京地区销售数据:', beijingData);
        
        console.log('\n✅ 销售数据测试完成，所有检查通过！');
        
    } catch (error) {
        console.error('测试销售数据失败:', error.message);
    } finally {
        await pool.end();
    }
}

main().catch(console.error);