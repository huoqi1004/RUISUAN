import { createSlice } from '@reduxjs/toolkit';

const visualizationSlice = createSlice({
  name: 'visualization',
  initialState: {
    chartType: 'line', // line, bar, pie, scatter, heatmap, radar
    theme: 'default', // default, dark, light, custom
    autoRefresh: true,
    refreshInterval: 5000, // 5 seconds
    chartOptions: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1000
      },
      grid: {
        show: true,
        borderColor: '#e0e0e0'
      },
      tooltip: {
        trigger: 'axis',
        formatter: '{b}: {c}'
      },
      legend: {
        show: true,
        position: 'top'
      }
    },
    activeCharts: [],
    dashboardLayout: {
      columns: 12,
      rows: 10,
      widgets: [
        {
          id: 'kpi-card-1',
          type: 'kpi',
          title: '总销售额',
          metric: 'sales',
          col: 0,
          row: 0,
          width: 3,
          height: 2,
          color: '#1890ff'
        },
        {
          id: 'kpi-card-2',
          type: 'kpi',
          title: '库存周转率',
          metric: 'inventory_turnover',
          col: 3,
          row: 0,
          width: 3,
          height: 2,
          color: '#52c41a'
        },
        {
          id: 'kpi-card-3',
          type: 'kpi',
          title: '订单履行周期',
          metric: 'order_fulfillment_cycle',
          col: 6,
          row: 0,
          width: 3,
          height: 2,
          color: '#faad14'
        },
        {
          id: 'kpi-card-4',
          type: 'kpi',
          title: '成交转化率',
          metric: 'conversion_rate',
          col: 9,
          row: 0,
          width: 3,
          height: 2,
          color: '#f5222d'
        },
        {
          id: 'chart-1',
          type: 'chart',
          title: '销售趋势',
          chartType: 'line',
          dataSource: 'sales_trend',
          col: 0,
          row: 2,
          width: 8,
          height: 5
        },
        {
          id: 'chart-2',
          type: 'chart',
          title: '区域销售分布',
          chartType: 'bar',
          dataSource: 'regional_sales',
          col: 8,
          row: 2,
          width: 4,
          height: 5
        },
        {
          id: 'chart-3',
          type: 'chart',
          title: '品类占比',
          chartType: 'pie',
          dataSource: 'category_distribution',
          col: 0,
          row: 7,
          width: 6,
          height: 3
        },
        {
          id: 'chart-4',
          type: 'chart',
          title: '实时数据流',
          chartType: 'line',
          dataSource: 'real_time_data',
          col: 6,
          row: 7,
          width: 6,
          height: 3
        }
      ]
    },
    customThemes: [],
    selectedDimensions: [],
    selectedMetrics: ['sales'],
    drilldownLevel: 0,
    isFullscreen: false,
    activeWidget: null
  },
  reducers: {
    setChartType: (state, action) => {
      state.chartType = action.payload;
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    toggleAutoRefresh: (state) => {
      state.autoRefresh = !state.autoRefresh;
    },
    setRefreshInterval: (state, action) => {
      state.refreshInterval = action.payload;
    },
    updateChartOptions: (state, action) => {
      state.chartOptions = { ...state.chartOptions, ...action.payload };
    },
    addActiveChart: (state, action) => {
      const existingChart = state.activeCharts.find(chart => chart.id === action.payload.id);
      if (!existingChart) {
        state.activeCharts.push(action.payload);
      }
    },
    removeActiveChart: (state, action) => {
      state.activeCharts = state.activeCharts.filter(chart => chart.id !== action.payload);
    },
    updateDashboardLayout: (state, action) => {
      state.dashboardLayout = { ...state.dashboardLayout, ...action.payload };
    },
    updateWidget: (state, action) => {
      const { id, updates } = action.payload;
      state.dashboardLayout.widgets = state.dashboardLayout.widgets.map(widget => 
        widget.id === id ? { ...widget, ...updates } : widget
      );
    },
    addWidget: (state, action) => {
      state.dashboardLayout.widgets.push(action.payload);
    },
    removeWidget: (state, action) => {
      state.dashboardLayout.widgets = state.dashboardLayout.widgets.filter(widget => widget.id !== action.payload);
    },
    setSelectedDimensions: (state, action) => {
      state.selectedDimensions = action.payload;
    },
    setSelectedMetrics: (state, action) => {
      state.selectedMetrics = action.payload;
    },
    setDrilldownLevel: (state, action) => {
      state.drilldownLevel = action.payload;
    },
    toggleFullscreen: (state, action) => {
      state.isFullscreen = action.payload;
    },
    setActiveWidget: (state, action) => {
      state.activeWidget = action.payload;
    },
    addCustomTheme: (state, action) => {
      state.customThemes.push(action.payload);
    },
    updateCustomTheme: (state, action) => {
      const { id, updates } = action.payload;
      state.customThemes = state.customThemes.map(theme => 
        theme.id === id ? { ...theme, ...updates } : theme
      );
    },
    removeCustomTheme: (state, action) => {
      state.customThemes = state.customThemes.filter(theme => theme.id !== action.payload);
    }
  }
});

export const { 
  setChartType, 
  setTheme, 
  toggleAutoRefresh, 
  setRefreshInterval, 
  updateChartOptions, 
  addActiveChart, 
  removeActiveChart, 
  updateDashboardLayout, 
  updateWidget, 
  addWidget, 
  removeWidget, 
  setSelectedDimensions, 
  setSelectedMetrics, 
  setDrilldownLevel, 
  toggleFullscreen, 
  setActiveWidget, 
  addCustomTheme, 
  updateCustomTheme, 
  removeCustomTheme 
} = visualizationSlice.actions;

export default visualizationSlice.reducer;
