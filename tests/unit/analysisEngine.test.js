// 分析引擎模块单元测试
const { expect } = require('chai');
const sinon = require('sinon');
const analysisEngine = require('../../src/modules/analysisEngine');

describe('AnalysisEngine', () => {
    // 在每个测试之前重置所有模拟
    beforeEach(() => {
        sinon.restore();
    });

    describe('trendAnalysis', () => {
        it('should return valid trend analysis result', async () => {
            // 模拟销售数据（包含timestamp字段）
            const salesData = [
                { timestamp: '2025-01-01T00:00:00Z', year: 2025, month: 1, region: '华东', category: 'electronics', amount: 150000 },
                { timestamp: '2025-02-01T00:00:00Z', year: 2025, month: 2, region: '华东', category: 'electronics', amount: 160000 },
                { timestamp: '2025-03-01T00:00:00Z', year: 2025, month: 3, region: '华东', category: 'electronics', amount: 170000 }
            ];

            // 执行趋势分析
            const result = await analysisEngine.trendAnalysis({
                data: salesData,
                metric: 'amount',
                timeRange: {
                    start: '2025-01-01T00:00:00Z',
                    end: '2025-03-31T23:59:59Z'
                },
                model: 'simple'
            });

            // 验证结果
            expect(result).to.be.an('object');
            expect(result).to.have.property('type', 'trend');
            expect(result).to.have.property('data');
            expect(result).to.have.property('trend');
            expect(result.data).to.have.property('dates');
            expect(result.data).to.have.property('values');
            expect(result.data.dates).to.have.lengthOf(salesData.length);
            expect(result.data.values).to.have.lengthOf(salesData.length);
        });

        it('should handle empty data gracefully', async () => {
            // 模拟空数据
            const salesData = [];

            // 执行趋势分析
            const result = await analysisEngine.trendAnalysis({
                data: salesData,
                metric: 'amount',
                timeRange: {
                    start: '2025-01-01T00:00:00Z',
                    end: '2025-03-31T23:59:59Z'
                }
            });

            // 验证结果
            expect(result).to.be.an('object');
            expect(result).to.have.property('data');
            expect(result.data.dates).to.be.an('array');
            expect(result.data.dates).to.have.lengthOf(0);
            expect(result.data.values).to.be.an('array');
            expect(result.data.values).to.have.lengthOf(0);
        });
    });

    describe('prediction', () => {
        it('should return valid prediction result', async () => {
            // 模拟销售数据（包含timestamp字段）
            const salesData = [
                { timestamp: '2025-01-01T00:00:00Z', year: 2025, month: 1, region: '华东', category: 'electronics', amount: 150000 },
                { timestamp: '2025-02-01T00:00:00Z', year: 2025, month: 2, region: '华东', category: 'electronics', amount: 160000 },
                { timestamp: '2025-03-01T00:00:00Z', year: 2025, month: 3, region: '华东', category: 'electronics', amount: 170000 }
            ];

            // 执行预测
            const result = await analysisEngine.prediction({
                data: salesData,
                metric: 'amount',
                timeRange: {
                    start: '2025-01-01T00:00:00Z',
                    end: '2025-03-31T23:59:59Z'
                },
                forecastDays: 3
            });

            // 验证结果
            expect(result).to.be.an('object');
            expect(result).to.have.property('type', 'prediction');
            expect(result).to.have.property('predictions');
            expect(result).to.have.property('accuracy');
            expect(result.predictions).to.be.an('object');
            expect(result.predictions).to.have.property('dates');
            expect(result.predictions).to.have.property('values');
        });
    });

    describe('multiDimension', () => {
        it('should return valid multi-dimension comparison result', async () => {
            // 模拟销售数据
            const salesData = [
                { year: 2025, month: 1, region: '华东', category: 'electronics', amount: 150000, sales: 1000, inventory: 500 },
                { year: 2025, month: 1, region: '华北', category: 'electronics', amount: 120000, sales: 800, inventory: 400 },
                { year: 2025, month: 1, region: '华南', category: 'electronics', amount: 130000, sales: 900, inventory: 450 },
                { year: 2025, month: 1, region: '华东', category: 'clothing', amount: 90000, sales: 600, inventory: 300 },
                { year: 2025, month: 1, region: '华北', category: 'clothing', amount: 80000, sales: 500, inventory: 250 },
                { year: 2025, month: 1, region: '华南', category: 'clothing', amount: 85000, sales: 550, inventory: 275 }
            ];

            // 执行多维度对比分析
            const result = await analysisEngine.multiDimension({
                data: salesData,
                metrics: ['amount', 'sales', 'inventory'],
                dimensions: ['region', 'category'],
                filters: {},
                method: 'pca'
            });

            // 验证结果
            expect(result).to.be.an('object');
            expect(result).to.have.property('type', 'multiDimension');
            expect(result).to.have.property('data');
            expect(result).to.have.property('result');
        });
    });

    describe('clustering', () => {
        it('should return valid clustering result', async () => {
            // 模拟销售数据
            const salesData = [
                { amount: 150000, sales: 1000, inventory: 500 },
                { amount: 120000, sales: 800, inventory: 400 },
                { amount: 130000, sales: 900, inventory: 450 },
                { amount: 90000, sales: 600, inventory: 300 },
                { amount: 80000, sales: 500, inventory: 250 },
                { amount: 85000, sales: 550, inventory: 275 }
            ];

            // 执行聚类分析
            const result = await analysisEngine.clustering({
                data: salesData,
                features: ['amount', 'sales', 'inventory'],
                k: 2,
                algorithm: 'kmeans'
            });

            // 验证结果
            expect(result).to.be.an('object');
            expect(result).to.have.property('type', 'clustering');
            expect(result).to.have.property('clusteringResult');
            expect(result).to.have.property('clusterAnalysis');
        });
    });

    describe('executeAnalysis', () => {
        it('should throw error for unsupported analysis type', async () => {
            // 执行不支持的分析类型
            try {
                await analysisEngine.executeAnalysis('unsupported_type', {});
                expect.fail('Expected error was not thrown');
            } catch (error) {
                expect(error.message).to.include('不支持的分析类型');
            }
        });
    });
});

// 运行测试
if (require.main === module) {
    require('mocha/bin/mocha')(__filename);
}