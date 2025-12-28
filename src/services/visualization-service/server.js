// 可视化服务
const express = require('express');
const cors = require('cors');
const config = require('../../config');
const logger = require('../../utils/logger');

const app = express();
const PORT = 3006;

// 配置CORS
app.use(cors(config.security.cors));

// 解析JSON请求体
app.use(express.json());

// 健康检查路由
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'visualization-service' });
});

// 生成图表配置路由
app.post('/api/visualization/generate-chart', (req, res) => {
    try {
        const { chartType, data, options } = req.body;
        
        // 根据图表类型生成不同的配置
        const chartConfig = generateChartConfig(chartType, data, options);
        
        res.json({
            success: true,
            chartConfig,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('生成图表配置失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 生成图表配置
function generateChartConfig(chartType, data, options) {
    const baseConfig = {
        type: chartType,
        data: {
            labels: data.labels || [],
            datasets: data.datasets || []
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            ...options
        }
    };
    
    // 根据图表类型添加特定配置
    switch (chartType) {
        case 'line':
            baseConfig.options = {
                ...baseConfig.options,
                scales: {
                    x: {
                        type: 'time',
                        time: {
                            unit: 'day'
                        }
                    },
                    y: {
                        beginAtZero: true
                    }
                }
            };
            break;
        case 'bar':
            baseConfig.options = {
                ...baseConfig.options,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            };
            break;
        case 'pie':
        case 'doughnut':
            baseConfig.options = {
                ...baseConfig.options,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                }
            };
            break;
        case 'scatter':
            baseConfig.options = {
                ...baseConfig.options,
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom'
                    }
                }
            };
            break;
    }
    
    return baseConfig;
}

// 404处理
app.use((req, res) => {
    res.status(404).json({ error: '未找到请求的资源' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    logger.error('可视化服务错误:', err);
    res.status(500).json({ error: '服务器内部错误', message: err.message });
});

// 启动服务器
app.listen(PORT, () => {
    logger.info(`可视化服务正在运行，端口: ${PORT}`);
});

// 优雅关闭
process.on('SIGINT', () => {
    logger.info('正在关闭可视化服务...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    logger.info('正在关闭可视化服务...');
    process.exit(0);
});
