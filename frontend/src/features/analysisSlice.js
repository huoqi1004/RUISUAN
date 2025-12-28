import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// 异步请求分析数据
export const fetchAnalysisData = createAsyncThunk(
  'analysis/fetchAnalysisData',
  async ({ type, params }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/api/analyze/${type}`, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取分析数据失败');
    }
  }
);

// 生成模拟日期数据
const generateDates = (days, startDate = new Date()) => {
  const dates = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(startDate);
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
};

// 生成模拟数值数据
const generateValues = (count, min = 100000, max = 300000) => {
  return Array.from({ length: count }, () => Math.floor(Math.random() * (max - min + 1)) + min);
};

// 生成模拟趋势数据
const generateTrendData = () => {
  const dates = generateDates(30);
  const actualValues = generateValues(30, 100000, 200000);
  const predictedValues = generateValues(30, 150000, 250000);
  
  return {
    dates,
    actualValues,
    predictedValues,
    overallTrend: 'up',
    growthRate: 12.5,
    accuracy: 92
  };
};

// 生成模拟预测数据
const generatePredictionData = () => {
  const historicalDates = generateDates(30);
  const predictedDates = generateDates(14, new Date(Date.now() + 24 * 60 * 60 * 1000));
  const dates = [...historicalDates, ...predictedDates];
  
  const historicalValues = generateValues(30, 100000, 200000);
  const predictedValues = generateValues(14, 150000, 250000);
  const confidenceInterval = generateValues(44, 120000, 220000);
  
  return {
    dates,
    historicalValues,
    predictedValues,
    confidenceInterval,
    accuracy: 0.92,
    forecastPeriod: 14,
    confidenceLevel: 0.95
  };
};

// 生成模拟多维度数据
const generateMultiDimensionData = () => {
  const xAxisData = ['华东', '华北', '华南', '西南', '西北', '东北'];
  const legendData = ['电子产品', '服装配饰', '家居用品', '食品饮料', '运动户外', '美妆护肤'];
  
  const seriesData = legendData.map(category => {
    return {
      name: category,
      data: generateValues(6, 100000, 500000),
      type: 'bar'
    };
  });
  
  return {
    xAxisData,
    legendData,
    seriesData,
    dimensions: 2,
    dataGroups: 6,
    maxDifference: 45.2
  };
};

// 生成模拟聚类数据
const generateClusteringData = () => {
  const clusterCount = 4;
  const clusterNames = ['高价值客户', '中等价值客户', '潜力客户', '低价值客户'];
  
  const clusterData = [];
  let totalDataPoints = 0;
  
  for (let i = 0; i < clusterCount; i++) {
    const clusterSize = Math.floor(Math.random() * 20) + 10;
    clusterData.push(clusterSize);
    totalDataPoints += clusterSize;
  }
  
  return {
    clusterNames,
    clusterData,
    clusterCount,
    totalDataPoints,
    intraClusterSimilarity: 0.78
  };
};

// 生成模拟销售趋势数据
const generateSalesTrendData = () => {
  const dates = generateDates(12);
  const values = generateValues(12, 120000, 260000);
  
  return {
    dates,
    values
  };
};

// 生成模拟区域销售数据
const generateRegionalSalesData = () => {
  return {
    regions: ['华东', '华北', '华南', '西南', '西北', '东北'],
    values: generateValues(6, 290000, 580000)
  };
};

// 生成模拟品类分布数据
const generateCategoryDistributionData = () => {
  return {
    data: [
      { value: 650000, name: '电子产品' },
      { value: 580000, name: '服装配饰' },
      { value: 420000, name: '家居用品' },
      { value: 350000, name: '食品饮料' },
      { value: 290000, name: '运动户外' },
      { value: 230000, name: '美妆护肤' }
    ]
  };
};

// 生成模拟实时数据
const generateRealTimeData = () => {
  return {
    timestamps: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
    values: generateValues(10, 120, 340)
  };
};

// 生成模拟区域热力图数据
const generateRegionHeatmapData = () => {
  const regions = ['华东', '华北', '华南', '西南', '西北', '东北'];
  const categories = ['电子产品', '服装配饰', '家居用品', '食品饮料', '运动户外', '美妆护肤'];
  const data = [];
  
  for (let i = 0; i < regions.length; i++) {
    for (let j = 0; j < categories.length; j++) {
      data.push([i, j, Math.floor(Math.random() * 600000) + 100000]);
    }
  }
  
  return {
    data
  };
};

const analysisSlice = createSlice({
  name: 'analysis',
  initialState: {
    data: {
      trend: generateTrendData(),
      prediction: generatePredictionData(),
      multiDimension: generateMultiDimensionData(),
      clustering: generateClusteringData(),
      // Dashboard页面所需的数据
      salesTrend: generateSalesTrendData(),
      regionalSales: generateRegionalSalesData(),
      categoryDistribution: generateCategoryDistributionData(),
      realTimeData: generateRealTimeData(),
      regionHeatmap: generateRegionHeatmapData(),
      explanation: '这是一个模拟的分析结果解释。'
    },
    loading: false,
    error: null,
    currentType: 'trend',
    history: [],
    selectedMetric: 'sales',
    timeRange: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      end: new Date().toISOString()
    },
    filters: {
      region: [],
      category: [],
      supplier: []
    }
  },
  reducers: {
    setCurrentType: (state, action) => {
      state.currentType = action.payload;
    },
    setSelectedMetric: (state, action) => {
      state.selectedMetric = action.payload;
    },
    setTimeRange: (state, action) => {
      state.timeRange = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    addToHistory: (state, action) => {
      state.history.push(action.payload);
      if (state.history.length > 10) {
        state.history.shift();
      }
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // 趋势分析
      .addCase(fetchAnalysisData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAnalysisData.fulfilled, (state, action) => {
        state.loading = false;
        // 根据分析类型更新对应的数据字段，而不是整个data对象
        if (action.payload.type === 'trend') {
          state.data.trend = {
            dates: action.payload.data.dates,
            actualValues: action.payload.data.values,
            predictedValues: [],
            overallTrend: action.payload.trend.overallTrend,
            growthRate: action.payload.trend.growthRate,
            accuracy: 0
          };
        } else if (action.payload.type === 'prediction') {
          state.data.prediction = {
            dates: action.payload.data.dates,
            historicalValues: action.payload.data.values,
            predictedValues: [],
            confidenceInterval: [],
            accuracy: 0,
            forecastPeriod: 0,
            confidenceLevel: 0
          };
        } else if (action.payload.type === 'multi-dimension') {
          // 处理多维度分析结果
        } else if (action.payload.type === 'clustering') {
          // 处理聚类分析结果
        }
        // 更新分析解释
        state.data.explanation = action.payload.explanation || '暂无分析解释';
        state.history.push({
          type: action.payload.type || 'trend',
          timestamp: new Date().toISOString(),
          data: action.payload
        });
      })
      .addCase(fetchAnalysisData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { 
  setCurrentType, 
  setSelectedMetric, 
  setTimeRange, 
  setFilters, 
  addToHistory, 
  clearError 
} = analysisSlice.actions;

export default analysisSlice.reducer;
