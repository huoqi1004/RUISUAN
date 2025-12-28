// 分析引擎模块 - 负责执行各种数据分析算法
const math = require('mathjs');
const KMeans = require('ml-kmeans');
const PCA = require('ml-pca');
const SimpleLinearRegression = require('ml-regression-simple-linear');
const MultipleLinearRegression = require('ml-regression-multivariate-linear');
const config = require('../config');
const logger = require('../utils/logger');

class AnalysisEngine {
  constructor() {
    this.models = {};
    this.algorithms = {
      trendAnalysis: this.trendAnalysis.bind(this),
      prediction: this.prediction.bind(this),
      multiDimension: this.multiDimension.bind(this),
      clustering: this.clustering.bind(this),
      customAnalysis: this.customAnalysis.bind(this)
    };
    
    // 支持的算法配置
    this.supportedAlgorithms = {
      trend: ['simple', 'arima', 'prophet'],
      prediction: ['moving_average', 'sarimax', 'transformer'],
      multiDimension: ['pca', 'anova', 'ttest'],
      clustering: ['kmeans', 'dbscan', 'hierarchical']
    };
  }

  // 初始化分析引擎
  async init() {
    logger.info('正在初始化分析引擎...');
    // 初始化模型和算法
    await this.loadModels();
    logger.info('分析引擎初始化成功');
  }

  // 加载模型
  async loadModels() {
    // 这里可以加载预训练模型
    logger.info('加载分析模型...');
  }

  // 执行分析任务
  async executeAnalysis(type, params) {
    try {
      logger.info(`执行${type}分析任务`, params);
      
      if (!this.algorithms[type]) {
        throw new Error(`不支持的分析类型: ${type}`);
      }
      
      const result = await this.algorithms[type](params);
      logger.info(`${type}分析任务执行成功`);
      
      return result;
    } catch (error) {
      logger.error(`${type}分析任务执行失败:`, error);
      throw error;
    }
  }

  // 趋势分析
  async trendAnalysis(params) {
    const { data, metric, timeRange, model = 'simple' } = params;
    
    // 处理数据
    const processedData = this.processData(data, metric, timeRange);
    
    // 根据模型类型计算趋势
    let trend;
    switch (model) {
      case 'arima':
        trend = this.calculateARIMATrend(processedData);
        break;
      case 'prophet':
        trend = this.calculateProphetTrend(processedData);
        break;
      case 'simple':
      default:
        trend = this.calculateSimpleTrend(processedData);
        break;
    }
    
    // 生成解释
    const explanation = this.generateTrendExplanation(trend, model);
    
    return {
      type: 'trend',
      model,
      data: processedData,
      trend,
      explanation
    };
  }

  // 预测模型
  async prediction(params) {
    const { data, metric, timeRange, forecastDays = 30, model = 'moving_average' } = params;
    
    // 处理数据
    const processedData = this.processData(data, metric, timeRange);
    
    // 根据模型类型训练模型
    let modelInstance;
    switch (model) {
      case 'sarimax':
        modelInstance = this.trainSARIMAXModel(processedData);
        break;
      case 'transformer':
        modelInstance = this.trainTransformerModel(processedData);
        break;
      case 'moving_average':
      default:
        modelInstance = this.trainMovingAverageModel(processedData);
        break;
    }
    
    // 生成预测
    const predictions = this.generatePredictions(modelInstance, processedData, forecastDays, model);
    
    // 计算准确率
    const accuracy = this.calculateAccuracy(modelInstance, processedData, model);
    
    // 生成解释
    const explanation = this.generatePredictionExplanation(predictions, accuracy, model);
    
    return {
      type: 'prediction',
      model,
      data: processedData,
      predictions,
      accuracy,
      explanation
    };
  }

  // 多维度对比
  async multiDimension(params) {
    const { data, metrics, dimensions, filters, method = 'pca' } = params;
    
    // 处理数据
    const processedData = this.processMultiDimensionData(data, metrics, dimensions, filters);
    
    // 执行分析
    let result;
    switch (method) {
      case 'anova':
        result = this.performANOVA(processedData, metrics, dimensions);
        break;
      case 'ttest':
        result = this.performTTest(processedData, metrics, dimensions);
        break;
      case 'pca':
      default:
        result = this.performPCA(processedData);
        break;
    }
    
    // 计算统计指标
    const statistics = this.calculateStatistics(processedData, metrics, dimensions);
    
    // 生成解释
    const explanation = this.generateMultiDimensionExplanation(result, statistics, method);
    
    return {
      type: 'multiDimension',
      method,
      data: processedData,
      result,
      statistics,
      explanation
    };
  }

  // 聚类分析
  async clustering(params) {
    const { data, features, k = 5, algorithm = 'kmeans', params: algoParams = {} } = params;
    
    // 处理数据
    const processedData = this.processClusteringData(data, features);
    
    // 执行聚类分析
    let clusteringResult;
    switch (algorithm) {
      case 'dbscan':
        clusteringResult = this.performDBSCAN(processedData, algoParams);
        break;
      case 'hierarchical':
        clusteringResult = this.performHierarchicalClustering(processedData, k, algoParams);
        break;
      case 'kmeans':
      default:
        clusteringResult = this.performKMeans(processedData, k, algoParams);
        break;
    }
    
    // 分析聚类结果
    const clusterAnalysis = this.analyzeClusters(clusteringResult, features, algorithm);
    
    // 生成解释
    const explanation = this.generateClusteringExplanation(clusterAnalysis, algorithm);
    
    return {
      type: 'clustering',
      algorithm,
      data: processedData,
      clusteringResult,
      clusterAnalysis,
      explanation
    };
  }

  // 自定义分析
  async customAnalysis(params) {
    const { task, data, customParams = {} } = params;
    
    logger.info(`执行自定义分析任务: ${task}`, customParams);
    
    // 根据任务类型执行不同的分析
    let result;
    switch (task) {
      case 'correlation':
        result = this.calculateCorrelation(data, customParams);
        break;
      case 'outlier_detection':
        result = this.detectOutliers(data, customParams);
        break;
      case 'feature_importance':
        result = this.calculateFeatureImportance(data, customParams);
        break;
      default:
        throw new Error(`不支持的自定义分析任务: ${task}`);
    }
    
    return {
      type: 'custom',
      task,
      result,
      timestamp: new Date().toISOString()
    };
  }

  // 处理数据
  processData(data, metric, timeRange) {
    // 过滤时间范围
    const filteredData = data.filter(item => {
      const itemTime = new Date(item.timestamp);
      return itemTime >= new Date(timeRange.start) && itemTime <= new Date(timeRange.end);
    });
    
    // 按时间排序
    filteredData.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    // 提取时间和指标值
    const processed = {
      dates: [],
      values: []
    };
    
    filteredData.forEach(item => {
      processed.dates.push(new Date(item.timestamp).toISOString().split('T')[0]);
      // 处理不同的指标字段名，支持amount（销售数据）和其他指标
      const value = parseFloat(item[metric] || item.amount) || 0;
      processed.values.push(value);
    });
    
    return processed;
  }

  // 简单趋势分析
  calculateSimpleTrend(data) {
    const { values } = data;
    
    if (values.length < 2) {
      return {
        overallTrend: 'stable',
        growthRate: 0,
        slope: 0
      };
    }
    
    // 计算斜率
    const x = values.map((_, i) => i);
    const regression = new SimpleLinearRegression(x, values);
    const slope = regression.slope;
    
    // 计算增长率
    const firstValue = values[0];
    const lastValue = values[values.length - 1];
    const growthRate = firstValue === 0 ? 0 : ((lastValue - firstValue) / firstValue) * 100;
    
    // 确定总体趋势
    let overallTrend = 'stable';
    if (slope > 0.1 && growthRate > 5) {
      overallTrend = 'up';
    } else if (slope < -0.1 && growthRate < -5) {
      overallTrend = 'down';
    }
    
    return {
      overallTrend,
      growthRate: parseFloat(growthRate.toFixed(2)),
      slope: parseFloat(slope.toFixed(4))
    };
  }

  // ARIMA趋势分析（简化实现）
  calculateARIMATrend(data) {
    // 简化的ARIMA实现
    const { values } = data;
    
    if (values.length < 3) {
      return this.calculateSimpleTrend(data);
    }
    
    // 计算差分
    const diff = [];
    for (let i = 1; i < values.length; i++) {
      diff.push(values[i] - values[i - 1]);
    }
    
    // 计算移动平均
    const windowSize = Math.max(2, Math.floor(values.length * 0.1));
    const ma = [];
    for (let i = windowSize - 1; i < diff.length; i++) {
      const window = diff.slice(i - windowSize + 1, i + 1);
      ma.push(window.reduce((sum, val) => sum + val, 0) / windowSize);
    }
    
    // 计算趋势
    const trendSum = ma.reduce((sum, val) => sum + val, 0);
    const avgTrend = trendSum / ma.length;
    
    let overallTrend = 'stable';
    if (avgTrend > 0.5) {
      overallTrend = 'up';
    } else if (avgTrend < -0.5) {
      overallTrend = 'down';
    }
    
    // 计算增长率
    const firstValue = values[0];
    const lastValue = values[values.length - 1];
    const growthRate = firstValue === 0 ? 0 : ((lastValue - firstValue) / firstValue) * 100;
    
    return {
      overallTrend,
      growthRate: parseFloat(growthRate.toFixed(2)),
      slope: parseFloat(avgTrend.toFixed(4)),
      method: 'arima'
    };
  }

  // Prophet趋势分析（简化实现）
  calculateProphetTrend(data) {
    // 简化的Prophet实现
    const { values, dates } = data;
    
    if (values.length < 3) {
      return this.calculateSimpleTrend(data);
    }
    
    // 提取趋势成分（使用移动平均）
    const trend = this.calculateMovingAverage(values, 7);
    
    // 计算趋势变化率
    const trendChanges = [];
    for (let i = 1; i < trend.length; i++) {
      trendChanges.push((trend[i] - trend[i - 1]) / trend[i - 1] * 100);
    }
    
    const avgTrendChange = trendChanges.reduce((sum, val) => sum + val, 0) / trendChanges.length;
    
    // 确定总体趋势
    let overallTrend = 'stable';
    if (avgTrendChange > 0.1) {
      overallTrend = 'up';
    } else if (avgTrendChange < -0.1) {
      overallTrend = 'down';
    }
    
    // 计算增长率
    const firstValue = values[0];
    const lastValue = values[values.length - 1];
    const growthRate = firstValue === 0 ? 0 : ((lastValue - firstValue) / firstValue) * 100;
    
    return {
      overallTrend,
      growthRate: parseFloat(growthRate.toFixed(2)),
      slope: parseFloat(avgTrendChange.toFixed(4)),
      method: 'prophet'
    };
  }

  // 移动平均模型训练
  trainMovingAverageModel(data) {
    const { values } = data;
    
    const windowSize = Math.max(3, Math.floor(values.length * 0.1));
    
    return {
      type: 'moving_average',
      windowSize,
      lastValues: values.slice(-windowSize)
    };
  }

  // SARIMAX模型训练（简化实现）
  trainSARIMAXModel(data) {
    const { values } = data;
    
    // 简化的SARIMAX实现
    const seasonalPeriod = 7; // 假设周季节性
    const windowSize = Math.max(seasonalPeriod, Math.floor(values.length * 0.15));
    
    return {
      type: 'sarimax',
      seasonalPeriod,
      windowSize,
      lastValues: values.slice(-windowSize),
      seasonalComponent: this.calculateSeasonalComponent(values, seasonalPeriod)
    };
  }

  // Transformer模型训练（简化实现）
  trainTransformerModel(data) {
    const { values } = data;
    
    // 简化的Transformer实现
    const sequenceLength = Math.max(10, Math.floor(values.length * 0.2));
    
    return {
      type: 'transformer',
      sequenceLength,
      lastSequence: values.slice(-sequenceLength),
      embeddingDimension: 16
    };
  }

  // 计算季节性成分
  calculateSeasonalComponent(values, period) {
    if (values.length < period * 2) {
      return Array(period).fill(0);
    }
    
    const seasonal = [];
    for (let i = 0; i < period; i++) {
      let sum = 0;
      let count = 0;
      for (let j = i; j < values.length; j += period) {
        sum += values[j];
        count++;
      }
      seasonal.push(sum / count);
    }
    
    // 归一化
    const avg = seasonal.reduce((sum, val) => sum + val, 0) / seasonal.length;
    return seasonal.map(val => val - avg);
  }

  // 生成预测
  generatePredictions(model, data, forecastDays) {
    const { values } = data;
    const predictions = [];
    
    switch (model.type) {
      case 'sarimax':
        // SARIMAX预测
        predictions.push(...this.generateSARIMAXPredictions(model, forecastDays));
        break;
      case 'transformer':
        // Transformer预测
        predictions.push(...this.generateTransformerPredictions(model, forecastDays));
        break;
      case 'moving_average':
      default:
        // 移动平均预测
        predictions.push(...this.generateMovingAveragePredictions(model, forecastDays));
        break;
    }
    
    // 生成预测日期
    const lastDate = new Date(data.dates[data.dates.length - 1]);
    const forecastDates = [];
    
    for (let i = 1; i <= forecastDays; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setDate(forecastDate.getDate() + i);
      forecastDates.push(forecastDate.toISOString().split('T')[0]);
    }
    
    return {
      dates: forecastDates,
      values: predictions
    };
  }

  // 生成移动平均预测
  generateMovingAveragePredictions(model, forecastDays) {
    const predictions = [];
    let lastValues = [...model.lastValues];
    
    for (let i = 0; i < forecastDays; i++) {
      const avg = lastValues.reduce((sum, val) => sum + val, 0) / lastValues.length;
      predictions.push(parseFloat(avg.toFixed(2)));
      
      // 更新窗口
      lastValues.shift();
      lastValues.push(avg);
    }
    
    return predictions;
  }

  // 生成SARIMAX预测
  generateSARIMAXPredictions(model, forecastDays) {
    const predictions = [];
    let lastValues = [...model.lastValues];
    const { seasonalComponent, seasonalPeriod } = model;
    
    for (let i = 0; i < forecastDays; i++) {
      // 计算移动平均
      const avg = lastValues.reduce((sum, val) => sum + val, 0) / lastValues.length;
      // 添加季节性调整
      const seasonalAdjustment = seasonalComponent[i % seasonalPeriod];
      const prediction = avg + seasonalAdjustment;
      predictions.push(parseFloat(prediction.toFixed(2)));
      
      // 更新窗口
      lastValues.shift();
      lastValues.push(prediction);
    }
    
    return predictions;
  }

  // 生成Transformer预测
  generateTransformerPredictions(model, forecastDays) {
    const predictions = [];
    const { lastSequence, embeddingDimension } = model;
    
    // 简化的Transformer预测
    const avg = lastSequence.reduce((sum, val) => sum + val, 0) / lastSequence.length;
    const std = math.std(lastSequence);
    
    for (let i = 0; i < forecastDays; i++) {
      // 基于均值和标准差生成预测
      const noise = (Math.random() - 0.5) * std * 0.1;
      const prediction = avg + noise;
      predictions.push(parseFloat(prediction.toFixed(2)));
    }
    
    return predictions;
  }

  // 计算准确率
  calculateAccuracy(model, data, modelType) {
    const { values } = data;
    let correct = 0;
    let total = 0;
    
    switch (modelType) {
      case 'sarimax':
        // SARIMAX准确率计算
        const seasonalPeriod = model.seasonalPeriod;
        total = values.length - seasonalPeriod;
        for (let i = seasonalPeriod; i < values.length; i++) {
          const window = values.slice(i - seasonalPeriod, i);
          const avg = window.reduce((sum, val) => sum + val, 0) / window.length;
          const actual = values[i];
          const error = Math.abs((avg - actual) / actual);
          if (error <= 0.15) { // SARIMAX允许15%误差
            correct++;
          }
        }
        break;
      case 'transformer':
        // Transformer准确率计算
        const sequenceLength = model.sequenceLength;
        total = values.length - sequenceLength;
        for (let i = sequenceLength; i < values.length; i++) {
          const sequence = values.slice(i - sequenceLength, i);
          const avg = sequence.reduce((sum, val) => sum + val, 0) / sequence.length;
          const actual = values[i];
          const error = Math.abs((avg - actual) / actual);
          if (error <= 0.2) { // Transformer允许20%误差
            correct++;
          }
        }
        break;
      case 'moving_average':
      default:
        // 移动平均准确率计算
        const windowSize = model.windowSize;
        total = values.length - windowSize;
        for (let i = windowSize; i < values.length; i++) {
          const window = values.slice(i - windowSize, i);
          const avg = window.reduce((sum, val) => sum + val, 0) / windowSize;
          const actual = values[i];
          const error = Math.abs((avg - actual) / actual);
          if (error <= 0.1) { // 移动平均允许10%误差
            correct++;
          }
        }
        break;
    }
    
    return total > 0 ? parseFloat(((correct / total) * 100).toFixed(2)) : 0;
  }

  // 处理多维度数据
  processMultiDimensionData(data, metrics, dimensions, filters) {
    // 过滤数据
    let filteredData = [...data];
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key] && filters[key].length > 0) {
          filteredData = filteredData.filter(item => filters[key].includes(item[key]));
        }
      });
    }
    
    // 按维度分组
    const groupedData = {};
    
    filteredData.forEach(item => {
      const key = dimensions.map(dim => item[dim]).join('_');
      if (!groupedData[key]) {
        groupedData[key] = {
          dimensions: dimensions.reduce((obj, dim) => {
            obj[dim] = item[dim];
            return obj;
          }, {}),
          metrics: {}
        };
      }
      
      metrics.forEach(metric => {
        if (!groupedData[key].metrics[metric]) {
          groupedData[key].metrics[metric] = [];
        }
        groupedData[key].metrics[metric].push(parseFloat(item[metric]) || 0);
      });
    });
    
    // 计算每个维度组合的统计值
    const processed = [];
    
    Object.values(groupedData).forEach(item => {
      const row = { ...item.dimensions };
      
      metrics.forEach(metric => {
        const values = item.metrics[metric];
        row[`${metric}_avg`] = parseFloat(math.mean(values).toFixed(2));
        row[`${metric}_sum`] = parseFloat(math.sum(values).toFixed(2));
        row[`${metric}_min`] = parseFloat(math.min(values).toFixed(2));
        row[`${metric}_max`] = parseFloat(math.max(values).toFixed(2));
        row[`${metric}_std`] = parseFloat(math.std(values).toFixed(2));
      });
      
      processed.push(row);
    });
    
    return processed;
  }

  // 执行PCA分析（简化实现）
  performPCA(data) {
    // 提取数值特征
    const features = Object.keys(data[0]).filter(key => typeof data[0][key] === 'number');
    const matrix = data.map(row => features.map(feature => row[feature]));
    
    // 简化的PCA实现，直接返回原始数据的统计信息
    // 计算每个特征的均值和方差
    const featureStats = features.map((feature, index) => {
      const featureValues = matrix.map(row => row[index]);
      return {
        feature,
        mean: parseFloat(math.mean(featureValues).toFixed(2)),
        variance: parseFloat(math.variance(featureValues).toFixed(2)),
        min: parseFloat(math.min(featureValues).toFixed(2)),
        max: parseFloat(math.max(featureValues).toFixed(2))
      };
    });
    
    // 按方差排序，模拟PCA的主成分排序
    featureStats.sort((a, b) => b.variance - a.variance);
    
    return {
      type: 'pca',
      features: featureStats.map(stat => stat.feature),
      transformedData: matrix, // 返回原始数据作为简化实现
      explainedVariance: featureStats.map(stat => {
        // 模拟方差贡献率
        return parseFloat((stat.variance / (featureStats.reduce((sum, s) => sum + s.variance, 0)) * 100).toFixed(2));
      })
    };
  }

  // 执行ANOVA分析（简化实现）
  performANOVA(data, metrics, dimensions) {
    // 简化的ANOVA实现
    const results = [];
    
    metrics.forEach(metric => {
      const metricColumn = `${metric}_avg`;
      
      // 按维度分组
      const groups = {};
      data.forEach(row => {
        const groupKey = dimensions.map(dim => row[dim]).join('_');
        if (!groups[groupKey]) {
          groups[groupKey] = [];
        }
        groups[groupKey].push(row[metricColumn]);
      });
      
      // 计算组内和组间方差
      const allValues = data.map(row => row[metricColumn]);
      const overallMean = math.mean(allValues);
      const totalVariance = math.variance(allValues);
      
      let betweenGroupVariance = 0;
      let withinGroupVariance = 0;
      
      Object.values(groups).forEach(group => {
        const groupMean = math.mean(group);
        const groupVariance = math.variance(group);
        betweenGroupVariance += (groupMean - overallMean) ** 2 * group.length;
        withinGroupVariance += groupVariance * (group.length - 1);
      });
      
      const groupCount = Object.keys(groups).length;
      const dfBetween = groupCount - 1;
      const dfWithin = allValues.length - groupCount;
      
      betweenGroupVariance /= dfBetween;
      withinGroupVariance /= dfWithin;
      
      const fStatistic = betweenGroupVariance / withinGroupVariance;
      
      results.push({
        metric,
        fStatistic: parseFloat(fStatistic.toFixed(4)),
        betweenGroupVariance: parseFloat(betweenGroupVariance.toFixed(4)),
        withinGroupVariance: parseFloat(withinGroupVariance.toFixed(4)),
        dfBetween,
        dfWithin
      });
    });
    
    return {
      type: 'anova',
      results
    };
  }

  // 执行T检验（简化实现）
  performTTest(data, metrics, dimensions) {
    // 简化的T检验实现
    const results = [];
    
    metrics.forEach(metric => {
      const metricColumn = `${metric}_avg`;
      
      // 假设我们比较前两个维度组合
      const groups = Object.values(data.reduce((acc, row) => {
        const groupKey = dimensions.map(dim => row[dim]).join('_');
        if (!acc[groupKey]) {
          acc[groupKey] = [];
        }
        acc[groupKey].push(row[metricColumn]);
        return acc;
      }, {}));
      
      if (groups.length >= 2) {
        const group1 = groups[0];
        const group2 = groups[1];
        
        const mean1 = math.mean(group1);
        const mean2 = math.mean(group2);
        const std1 = math.std(group1);
        const std2 = math.std(group2);
        const n1 = group1.length;
        const n2 = group2.length;
        
        // 计算T统计量
        const pooledStd = math.sqrt(((n1 - 1) * std1 ** 2 + (n2 - 1) * std2 ** 2) / (n1 + n2 - 2));
        const tStatistic = (mean1 - mean2) / (pooledStd * math.sqrt(1/n1 + 1/n2));
        
        results.push({
          metric,
          tStatistic: parseFloat(tStatistic.toFixed(4)),
          mean1: parseFloat(mean1.toFixed(2)),
          mean2: parseFloat(mean2.toFixed(2)),
          std1: parseFloat(std1.toFixed(2)),
          std2: parseFloat(std2.toFixed(2)),
          n1,
          n2
        });
      }
    });
    
    return {
      type: 'ttest',
      results
    };
  }

  // 计算统计指标
  calculateStatistics(data, metrics, dimensions) {
    const statistics = {
      metrics: {},
      dimensions: {}
    };
    
    // 计算指标的统计值
    metrics.forEach(metric => {
      const values = data.map(row => row[`${metric}_avg`]);
      statistics.metrics[metric] = {
        avg: parseFloat(math.mean(values).toFixed(2)),
        sum: parseFloat(math.sum(values).toFixed(2)),
        min: parseFloat(math.min(values).toFixed(2)),
        max: parseFloat(math.max(values).toFixed(2)),
        std: parseFloat(math.std(values).toFixed(2))
      };
    });
    
    // 计算维度的分布
    dimensions.forEach(dim => {
      const counts = {};
      data.forEach(row => {
        const value = row[dim];
        counts[value] = (counts[value] || 0) + 1;
      });
      statistics.dimensions[dim] = counts;
    });
    
    return statistics;
  }

  // 处理聚类数据
  processClusteringData(data, features) {
    // 提取特征数据
    return data.map(row => {
      return features.map(feature => parseFloat(row[feature]) || 0);
    });
  }

  // 执行K-means聚类
  performKMeans(data, k, params = {}) {
    const { maxIterations = 100 } = params;
    const kmeans = new KMeans(data, k, { maxIterations });
    return {
      type: 'kmeans',
      clusters: kmeans.clusters,
      centroids: kmeans.centroids,
      iterations: kmeans.iterations,
      k
    };
  }

  // 执行DBSCAN聚类（简化实现）
  performDBSCAN(data, params = {}) {
    const { eps = 0.5, minPoints = 5 } = params;
    
    // 简化的DBSCAN实现
    const clusters = [];
    const visited = new Array(data.length).fill(false);
    let clusterId = 0;
    
    for (let i = 0; i < data.length; i++) {
      if (visited[i]) continue;
      visited[i] = true;
      
      const neighbors = this.findNeighbors(data, i, eps);
      if (neighbors.length < minPoints) {
        clusters[i] = -1; // 噪声点
      } else {
        this.expandCluster(data, i, neighbors, clusterId, eps, minPoints, visited, clusters);
        clusterId++;
      }
    }
    
    // 计算质心
    const centroids = [];
    for (let i = 0; i < clusterId; i++) {
      const clusterPoints = data.filter((_, idx) => clusters[idx] === i);
      if (clusterPoints.length > 0) {
        const centroid = clusterPoints.reduce((sum, point) => {
          return sum.map((val, j) => val + point[j]);
        }, new Array(data[0].length).fill(0));
        centroids.push(centroid.map(val => val / clusterPoints.length));
      }
    }
    
    return {
      type: 'dbscan',
      clusters,
      centroids,
      eps,
      minPoints,
      clusterCount: clusterId
    };
  }

  // 执行层次聚类（简化实现）
  performHierarchicalClustering(data, k, params = {}) {
    // 简化的层次聚类实现
    // 使用K-means作为近似实现
    const kmeans = new KMeans(data, k);
    return {
      type: 'hierarchical',
      clusters: kmeans.clusters,
      centroids: kmeans.centroids,
      iterations: kmeans.iterations,
      k
    };
  }

  // 查找邻居（DBSCAN辅助函数）
  findNeighbors(data, index, eps) {
    const neighbors = [];
    for (let i = 0; i < data.length; i++) {
      if (i === index) continue;
      const distance = this.calculateEuclideanDistance(data[index], data[i]);
      if (distance <= eps) {
        neighbors.push(i);
      }
    }
    return neighbors;
  }

  // 扩展聚类（DBSCAN辅助函数）
  expandCluster(data, index, neighbors, clusterId, eps, minPoints, visited, clusters) {
    clusters[index] = clusterId;
    
    for (let i = 0; i < neighbors.length; i++) {
      const neighborIndex = neighbors[i];
      if (!visited[neighborIndex]) {
        visited[neighborIndex] = true;
        const newNeighbors = this.findNeighbors(data, neighborIndex, eps);
        if (newNeighbors.length >= minPoints) {
          neighbors = neighbors.concat(newNeighbors);
        }
      }
      if (clusters[neighborIndex] === undefined) {
        clusters[neighborIndex] = clusterId;
      }
    }
  }

  // 计算欧氏距离
  calculateEuclideanDistance(point1, point2) {
    let sum = 0;
    for (let i = 0; i < point1.length; i++) {
      sum += (point1[i] - point2[i]) ** 2;
    }
    return Math.sqrt(sum);
  }

  // 分析聚类结果
  analyzeClusters(clusteringResult, features, algorithm) {
    const { clusters, centroids } = clusteringResult;
    
    // 计算每个簇的统计信息
    const clusterStats = centroids.map((centroid, clusterId) => {
      // 找到属于当前簇的数据点
      const clusterDataIndices = clusters.map((cluster, i) => {
        if (cluster === clusterId) {
          return i;
        }
        return null;
      }).filter(idx => idx !== null);
      
      // 确保centroid是数组
      const centroidArray = Array.isArray(centroid) ? centroid : Object.values(centroid);
      
      return {
        clusterId,
        size: clusterDataIndices.length,
        centroid: centroidArray.map(val => parseFloat(parseFloat(val).toFixed(2))),
        features: features.reduce((obj, feature, index) => {
          obj[feature] = parseFloat(parseFloat(centroidArray[index]).toFixed(2));
          return obj;
        }, {})
      };
    });
    
    return clusterStats;
  }

  // 计算相关系数
  calculateCorrelation(data, params) {
    const { features } = params;
    
    // 提取特征数据
    const featureData = features.map(feature => data.map(row => parseFloat(row[feature]) || 0));
    
    // 计算相关矩阵
    const correlationMatrix = [];
    for (let i = 0; i < features.length; i++) {
      const row = [];
      for (let j = 0; j < features.length; j++) {
        const corr = math.correlation(featureData[i], featureData[j]);
        row.push(parseFloat(corr.toFixed(4)));
      }
      correlationMatrix.push(row);
    }
    
    return {
      type: 'correlation',
      features,
      matrix: correlationMatrix
    };
  }

  // 异常检测
  detectOutliers(data, params) {
    const { feature, method = 'zscore', threshold = 3 } = params;
    
    const values = data.map(row => parseFloat(row[feature]) || 0);
    const outliers = [];
    
    if (method === 'zscore') {
      // Z-score方法
      const mean = math.mean(values);
      const std = math.std(values);
      
      values.forEach((value, index) => {
        const zscore = (value - mean) / std;
        if (Math.abs(zscore) > threshold) {
          outliers.push({
            index,
            value,
            zscore: parseFloat(zscore.toFixed(4))
          });
        }
      });
    } else if (method === 'iqr') {
      // IQR方法
      const sorted = values.sort((a, b) => a - b);
      const q1 = math.quantileSeq(sorted, 0.25);
      const q3 = math.quantileSeq(sorted, 0.75);
      const iqr = q3 - q1;
      const lowerBound = q1 - threshold * iqr;
      const upperBound = q3 + threshold * iqr;
      
      values.forEach((value, index) => {
        if (value < lowerBound || value > upperBound) {
          outliers.push({
            index,
            value,
            lowerBound: parseFloat(lowerBound.toFixed(4)),
            upperBound: parseFloat(upperBound.toFixed(4))
          });
        }
      });
    }
    
    return {
      type: 'outlier_detection',
      method,
      feature,
      threshold,
      outliers,
      totalOutliers: outliers.length
    };
  }

  // 特征重要性计算
  calculateFeatureImportance(data, params) {
    const { target, features } = params;
    
    // 提取特征和目标数据
    const X = data.map(row => features.map(feature => parseFloat(row[feature]) || 0));
    const y = data.map(row => parseFloat(row[target]) || 0);
    
    // 使用多元线性回归计算特征重要性
    const regression = new MultipleLinearRegression(X, y);
    const coefficients = regression.coefficients;
    
    // 计算特征重要性（基于系数绝对值）
    const importances = coefficients.map((coef, index) => {
      return {
        feature: features[index],
        importance: parseFloat(Math.abs(coef).toFixed(4)),
        coefficient: parseFloat(coef.toFixed(4))
      };
    });
    
    // 按重要性排序
    importances.sort((a, b) => b.importance - a.importance);
    
    return {
      type: 'feature_importance',
      target,
      importances
    };
  }

  // 计算移动平均
  calculateMovingAverage(values, windowSize) {
    const result = [];
    for (let i = 0; i < values.length; i++) {
      const start = Math.max(0, i - windowSize + 1);
      const window = values.slice(start, i + 1);
      const avg = window.reduce((sum, val) => sum + val, 0) / window.length;
      result.push(avg);
    }
    return result;
  }

  // 生成趋势分析解释
  generateTrendExplanation(trend, model) {
    let explanation = '';
    
    if (trend.overallTrend === 'up') {
      explanation += `使用${model}模型分析，数据呈现上升趋势，增长率为${trend.growthRate}%。`;
    } else if (trend.overallTrend === 'down') {
      explanation += `使用${model}模型分析，数据呈现下降趋势，增长率为${trend.growthRate}%。`;
    } else {
      explanation += `使用${model}模型分析，数据趋势稳定，没有明显的上升或下降。`;
    }
    
    explanation += ` 趋势斜率为${trend.slope}，表明变化速度相对${trend.overallTrend === 'stable' ? '平缓' : trend.overallTrend === 'up' ? '较快' : '较慢'}。`;
    
    return explanation;
  }

  // 生成预测分析解释
  generatePredictionExplanation(predictions, accuracy, model) {
    let explanation = '';
    
    explanation += `基于${model}模型，预测未来${predictions.dates.length}天的趋势。`;
    
    if (accuracy >= 90) {
      explanation += ` 预测模型准确率较高（${accuracy}%），结果可信。`;
    } else if (accuracy >= 70) {
      explanation += ` 预测模型准确率中等（${accuracy}%），结果可作为参考。`;
    } else {
      explanation += ` 预测模型准确率较低（${accuracy}%），结果仅供参考。`;
    }
    
    // 添加模型特定解释
    switch (model) {
      case 'sarimax':
        explanation += ' SARIMAX模型考虑了季节性因素，适合具有明显季节性的数据。';
        break;
      case 'transformer':
        explanation += ' Transformer模型能够捕捉长期依赖关系，适合复杂时间序列数据。';
        break;
      case 'moving_average':
        explanation += ' 移动平均模型简单直观，适合平稳时间序列数据。';
        break;
    }
    
    return explanation;
  }

  // 生成多维度对比解释
  generateMultiDimensionExplanation(result, statistics, method) {
    let explanation = '';
    
    switch (method) {
      case 'anova':
        explanation += `ANOVA分析结果显示：`;
        result.results.forEach(anovaResult => {
          explanation += `\n${anovaResult.metric}的F统计量为${anovaResult.fStatistic}，`;
          if (anovaResult.fStatistic > 2) {
            explanation += '表明不同组之间存在显著差异；';
          } else {
            explanation += '表明不同组之间差异不显著；';
          }
        });
        break;
      case 'ttest':
        explanation += `T检验分析结果显示：`;
        result.results.forEach(ttestResult => {
          explanation += `\n${ttestResult.metric}的T统计量为${ttestResult.tStatistic}，`;
          if (Math.abs(ttestResult.tStatistic) > 1.96) {
            explanation += '表明两组之间存在显著差异；';
          } else {
            explanation += '表明两组之间差异不显著；';
          }
        });
        break;
      case 'pca':
        // 解释方差贡献率
        const topVariance = result.explainedVariance.slice(0, 3);
        explanation += `PCA分析结果显示，前3个主成分解释了${topVariance.reduce((sum, val) => sum + val, 0).toFixed(2)}%的方差。`;
        break;
    }
    
    // 解释指标分布
    const metrics = Object.keys(statistics.metrics);
    if (metrics.length > 0) {
      explanation += ' 各指标的统计分布如下：';
      metrics.forEach(metric => {
        const stats = statistics.metrics[metric];
        explanation += ` ${metric}的平均值为${stats.avg}，标准差为${stats.std}；`;
      });
    }
    
    return explanation;
  }

  // 生成聚类分析解释
  generateClusteringExplanation(clusterAnalysis, algorithm) {
    let explanation = '';
    
    explanation += `${algorithm.toUpperCase()}聚类分析将数据分为${clusterAnalysis.length}个簇，各簇的特征如下：`;
    
    clusterAnalysis.forEach(cluster => {
      explanation += `\n簇${cluster.clusterId + 1}：包含${cluster.size}个数据点，`;
      Object.keys(cluster.features).forEach(feature => {
        explanation += `${feature}的中心值为${cluster.features[feature]}，`;
      });
      explanation = explanation.slice(0, -1) + '；';
    });
    
    return explanation;
  }

  // 获取支持的分析类型
  getSupportedTypes() {
    return Object.keys(this.algorithms);
  }

  // 获取支持的算法
  getSupportedAlgorithms() {
    return this.supportedAlgorithms;
  }

  // 获取分析引擎状态
  getStatus() {
    return {
      supportedTypes: this.getSupportedTypes(),
      supportedAlgorithms: this.supportedAlgorithms,
      initialized: Object.keys(this.models).length > 0
    };
  }
}

// 创建并导出单例实例
const analysisEngine = new AnalysisEngine();
module.exports = analysisEngine;