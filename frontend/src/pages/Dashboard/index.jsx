import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, Row, Col, Typography, Spin, Empty, Statistic, Tag, List, Avatar, Button, Select, DatePicker } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, LoadingOutlined } from '@ant-design/icons';
import * as echarts from 'echarts';
import { fetchAnalysisData } from '@/features/analysisSlice';
import dayjs from 'dayjs';
import './index.css';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const Dashboard = () => {
  const dispatch = useDispatch();
  const analysisState = useSelector(state => state.analysis);
  const chartRefs = useRef({});
  const charts = useRef({});

  // 时间范围和筛选条件状态
  const [timeRange, setTimeRange] = useState('today'); // today, week, month, custom
  const [customDateRange, setCustomDateRange] = useState(null);
  const [filters, setFilters] = useState({
    region: [],
    category: [],
    supplier: []
  });

  // 初始化数据和图表
  useEffect(() => {
    // 首次加载时获取数据
    if (!analysisState.data) {
      handleRefresh();
    }
  }, []);

  // 监听数据变化，初始化或更新图表
  useEffect(() => {
    if (analysisState.data) {
      initializeCharts();
    }
  }, [analysisState.data]);

  // 组件卸载时销毁图表
  useEffect(() => {
    return () => {
      // 销毁图表实例
      Object.values(charts.current).forEach(chart => chart.dispose());
    };
  }, []);

  // 处理时间范围切换
  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    handleRefresh();
  };

  // 处理自定义日期范围变化
  const handleCustomDateRangeChange = (dates) => {
    setCustomDateRange(dates);
    if (dates) {
      setTimeRange('custom');
      handleRefresh();
    }
  };

  // 处理筛选条件变化
  const handleFilterChange = (type, values) => {
    setFilters(prev => ({
      ...prev,
      [type]: values
    }));
    handleRefresh();
  };

  // 处理图表联动 - 点击某个图表的数据点，联动其他图表
  const handleChartClick = (chartType, data) => {
    console.log(`Clicked ${chartType} chart:`, data);
    // 这里可以实现图表联动逻辑
    // 例如，点击区域销售分布图表的某个区域，过滤其他图表显示该区域的数据
  };

  // 处理钻取操作 - 从宏观数据到微观数据
  const handleDrillDown = (chartType, data) => {
    console.log(`Drill down ${chartType} chart:`, data);
    // 这里可以实现钻取逻辑
    // 例如，从全国销售数据钻取到某个区域的销售数据
  };

  // 初始化所有图表
  const initializeCharts = () => {
    // 销售趋势图
    if (chartRefs.current.salesTrend) {
      charts.current.salesTrend = echarts.init(chartRefs.current.salesTrend);
      renderSalesTrendChart(charts.current.salesTrend);
    }

    // 区域销售分布
    if (chartRefs.current.regionalSales) {
      charts.current.regionalSales = echarts.init(chartRefs.current.regionalSales);
      renderRegionalSalesChart(charts.current.regionalSales);
    }

    // 品类占比
    if (chartRefs.current.categoryDistribution) {
      charts.current.categoryDistribution = echarts.init(chartRefs.current.categoryDistribution);
      renderCategoryDistributionChart(charts.current.categoryDistribution);
    }

    // 实时数据流
    if (chartRefs.current.realTimeData) {
      charts.current.realTimeData = echarts.init(chartRefs.current.realTimeData);
      renderRealTimeDataChart(charts.current.realTimeData);
    }

    // 区域热力图
    if (chartRefs.current.regionHeatmap) {
      charts.current.regionHeatmap = echarts.init(chartRefs.current.regionHeatmap);
      renderRegionHeatmap(charts.current.regionHeatmap);
    }
  };

  // 销售趋势图
  const renderSalesTrendChart = (chart) => {
    const option = {
      title: {
        text: '销售趋势分析',
        left: 'left',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'axis',
        formatter: '{b}: {c} 元'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: analysisState.data?.salesTrend?.dates || ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      },
      yAxis: {
        type: 'value',
        name: '销售额（元）',
        axisLabel: {
          formatter: '{value}'
        }
      },
      series: [{
        data: analysisState.data?.salesTrend?.values || [120000, 135000, 150000, 145000, 160000, 175000, 180000, 195000, 210000, 225000, 240000, 260000],
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#1890ff'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: 'rgba(24, 144, 255, 0.3)'
            }, {
              offset: 1, color: 'rgba(24, 144, 255, 0.1)'
            }]
          }
        },
        markPoint: {
          data: [
            { type: 'max', name: '最大值' },
            { type: 'min', name: '最小值' }
          ]
        },
        // 添加图表点击事件
        emphasis: {
          focus: 'series'
        }
      }],
      // 添加图表点击事件
      click: (params) => {
        handleChartClick('salesTrend', params);
      }
    };
    chart.setOption(option);
    // 添加钻取事件监听
    chart.on('dblclick', (params) => {
      handleDrillDown('salesTrend', params);
    });
  };

  // 区域销售分布
  const renderRegionalSalesChart = (chart) => {
    const option = {
      title: {
        text: '区域销售分布',
        left: 'left',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        formatter: '{b}: {c} 元'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: analysisState.data?.regionalSales?.regions || ['华东', '华北', '华南', '西南', '西北', '东北'],
        axisLabel: {
          rotate: 30
        }
      },
      yAxis: {
        type: 'value',
        name: '销售额（元）'
      },
      series: [{
        data: analysisState.data?.regionalSales?.values || [580000, 450000, 520000, 380000, 290000, 330000],
        type: 'bar',
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: '#52c41a'
            }, {
              offset: 1, color: '#95de64'
            }]
          }
        },
        emphasis: {
          itemStyle: {
            color: '#389e0d'
          }
        }
      }],
      // 添加图表点击事件
      click: (params) => {
        handleChartClick('regionalSales', params);
      }
    };
    chart.setOption(option);
    // 添加钻取事件监听
    chart.on('dblclick', (params) => {
      handleDrillDown('regionalSales', params);
    });
  };

  // 品类占比
  const renderCategoryDistributionChart = (chart) => {
    const option = {
      title: {
        text: '品类销售占比',
        left: 'left',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} 元 ({d}%)'
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
        type: 'scroll'
      },
      series: [{
        name: '品类销售',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: analysisState.data?.categoryDistribution?.data || [
          { value: 650000, name: '电子产品' },
          { value: 580000, name: '服装配饰' },
          { value: 420000, name: '家居用品' },
          { value: 350000, name: '食品饮料' },
          { value: 290000, name: '运动户外' },
          { value: 230000, name: '美妆护肤' }
        ]
      }],
      // 添加图表点击事件
      click: (params) => {
        handleChartClick('categoryDistribution', params);
      }
    };
    chart.setOption(option);
    // 添加钻取事件监听
    chart.on('dblclick', (params) => {
      handleDrillDown('categoryDistribution', params);
    });
  };

  // 实时数据流
  const renderRealTimeDataChart = (chart) => {
    const option = {
      title: {
        text: '实时销售数据',
        left: 'left',
        textStyle: {
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'axis',
        formatter: '{b}: {c} 单'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: analysisState.data?.realTimeData?.timestamps || ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
        axisLabel: {
          rotate: 45
        }
      },
      yAxis: {
        type: 'value',
        name: '订单量'
      },
      series: [{
        data: analysisState.data?.realTimeData?.values || [120, 190, 300, 278, 189, 239, 340, 340, 310, 320],
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#faad14'
        },
        lineStyle: {
          width: 3
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: 'rgba(250, 173, 20, 0.3)'
            }, {
              offset: 1, color: 'rgba(250, 173, 20, 0.1)'
            }]
          }
        }
      }],
      // 添加图表点击事件
      click: (params) => {
        handleChartClick('realTimeData', params);
      }
    };
    chart.setOption(option);
    // 添加钻取事件监听
    chart.on('dblclick', (params) => {
      handleDrillDown('realTimeData', params);
    });
  };

  // 区域热力图
  const renderRegionHeatmap = (chart) => {
    const option = {
      title: {
        text: '区域销售热力图',
        left: 'left',
        textStyle: {
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        formatter: function(params) {
          return `${params.name}: ${params.value[2]} 元`;
        }
      },
      xAxis: {
        type: 'category',
        data: ['华东', '华北', '华南', '西南', '西北', '东北'],
        axisLabel: {
          rotate: 30
        }
      },
      yAxis: {
        type: 'category',
        data: ['电子产品', '服装配饰', '家居用品', '食品饮料', '运动户外', '美妆护肤']
      },
      visualMap: {
        min: 100000,
        max: 700000,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '10%',
        textStyle: {
          fontSize: 12
        }
      },
      series: [{
        name: '区域销售热力图',
        type: 'heatmap',
        data: analysisState.data?.regionHeatmap?.data || [
          [0, 0, 650000],
          [0, 1, 580000],
          [0, 2, 420000],
          [0, 3, 350000],
          [0, 4, 290000],
          [0, 5, 230000],
          [1, 0, 520000],
          [1, 1, 480000],
          [1, 2, 360000],
          [1, 3, 290000],
          [1, 4, 250000],
          [1, 5, 190000],
          [2, 0, 480000],
          [2, 1, 450000],
          [2, 2, 320000],
          [2, 3, 270000],
          [2, 4, 220000],
          [2, 5, 180000],
          [3, 0, 380000],
          [3, 1, 350000],
          [3, 2, 280000],
          [3, 3, 230000],
          [3, 4, 190000],
          [3, 5, 150000],
          [4, 0, 290000],
          [4, 1, 260000],
          [4, 2, 210000],
          [4, 3, 170000],
          [4, 4, 140000],
          [4, 5, 110000],
          [5, 0, 330000],
          [5, 1, 300000],
          [5, 2, 240000],
          [5, 3, 200000],
          [5, 4, 160000],
          [5, 5, 130000]
        ],
        label: {
          show: true,
          formatter: '{c}',
          fontSize: 10
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }],
      // 添加图表点击事件
      click: (params) => {
        handleChartClick('regionHeatmap', params);
      }
    };
    chart.setOption(option);
    // 添加钻取事件监听
    chart.on('dblclick', (params) => {
      handleDrillDown('regionHeatmap', params);
    });
  };

  // 刷新数据
  const handleRefresh = () => {
    dispatch(fetchAnalysisData({ 
      type: 'trend',
      params: {
        metric: 'sales',
        timeRange: timeRange,
        customDateRange: customDateRange,
        filters: filters
      }
    }));
  };

  // 模拟实时数据更新
  useEffect(() => {
    const interval = setInterval(() => {
      // 模拟数据更新
      if (analysisState.data && charts.current.realTimeData) {
        // 更新实时销售数据流
        const newValues = [...analysisState.data.realTimeData?.values || [120, 190, 300, 278, 189, 239, 340, 340, 310, 320]];
        newValues.shift();
        newValues.push(Math.floor(Math.random() * 200) + 150);
        
        charts.current.realTimeData.setOption({
          series: [{
            data: newValues
          }]
        });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [analysisState.data]);

  // 模拟KPI数据
  const kpiData = {
    totalSales: 2568000,
    salesGrowth: 12.5,
    avgOrderValue: 896,
    conversionRate: 3.2,
    inventoryTurnover: 8.5,
    otif: 96.8,
    supplierScore: 4.6
  };

  // 模拟实时数据流
  const realTimeEvents = [
    { id: 1, type: 'order', content: '订单 #10086 已完成，金额：1256.00 元', time: '2025-01-15 14:32:45', status: 'success' },
    { id: 2, type: 'inventory', content: '商品 SKU001 库存不足，当前库存：5', time: '2025-01-15 14:31:22', status: 'warning' },
    { id: 3, type: 'supplier', content: '供应商 ABC 交货延迟，订单 #PO20250115001', time: '2025-01-15 14:29:18', status: 'error' },
    { id: 4, type: 'sales', content: '华南地区销售额突破 500,000 元', time: '2025-01-15 14:27:05', status: 'success' },
    { id: 5, type: 'order', content: '订单 #10085 已支付，金额：899.00 元', time: '2025-01-15 14:25:33', status: 'success' },
    { id: 6, type: 'inventory', content: '商品 SKU002 入库 100 件', time: '2025-01-15 14:23:47', status: 'success' }
  ];

  return (
    <div className="dashboard-container">
      {/* 页面标题和操作栏 */}
      <div className="dashboard-header">
        <Row gutter={16} align="middle" justify="space-between">
          <Col span={8}>
            <Title level={3} style={{ margin: 0 }}>商业智能仪表盘</Title>
            <Text type="secondary">实时监控核心业务指标</Text>
          </Col>
          
          {/* 时间范围和筛选条件 */}
          <Col span={16}>
            <div className="dashboard-controls">
              <div className="time-range-controls">
                <Button 
                  type={timeRange === 'today' ? 'primary' : 'default'} 
                  onClick={() => handleTimeRangeChange('today')}
                >
                  今天
                </Button>
                <Button 
                  type={timeRange === 'week' ? 'primary' : 'default'} 
                  onClick={() => handleTimeRangeChange('week')}
                >
                  本周
                </Button>
                <Button 
                  type={timeRange === 'month' ? 'primary' : 'default'} 
                  onClick={() => handleTimeRangeChange('month')}
                >
                  本月
                </Button>
                <RangePicker 
                  value={customDateRange} 
                  onChange={handleCustomDateRangeChange}
                  style={{ marginLeft: 8 }}
                />
              </div>
              
              <div className="filter-controls">
                <Select
                  mode="multiple"
                  placeholder="选择区域"
                  style={{ width: 200, marginLeft: 16 }}
                  onChange={(values) => handleFilterChange('region', values)}
                >
                  <Select.Option value="华东">华东</Select.Option>
                  <Select.Option value="华北">华北</Select.Option>
                  <Select.Option value="华南">华南</Select.Option>
                  <Select.Option value="西南">西南</Select.Option>
                  <Select.Option value="西北">西北</Select.Option>
                  <Select.Option value="东北">东北</Select.Option>
                </Select>
                
                <Select
                  mode="multiple"
                  placeholder="选择品类"
                  style={{ width: 200, marginLeft: 16 }}
                  onChange={(values) => handleFilterChange('category', values)}
                >
                  <Select.Option value="电子产品">电子产品</Select.Option>
                  <Select.Option value="服装配饰">服装配饰</Select.Option>
                  <Select.Option value="家居用品">家居用品</Select.Option>
                  <Select.Option value="食品饮料">食品饮料</Select.Option>
                  <Select.Option value="运动户外">运动户外</Select.Option>
                  <Select.Option value="美妆护肤">美妆护肤</Select.Option>
                </Select>
                
                <button className="refresh-btn" onClick={handleRefresh} style={{ marginLeft: 16 }}>
                  <LoadingOutlined /> 刷新数据
                </button>
              </div>
            </div>
          </Col>
        </Row>
      </div>

      {/* 三栏布局 */}
      <div className="dashboard-layout">
        {/* 左侧KPI卡片区域 (25%宽度) */}
        <div className="left-panel">
          <Title level={4} style={{ marginBottom: 16 }}>核心KPI指标</Title>
          
          {/* KPI卡片 */}
          <div className="kpi-cards">
            <Card className="kpi-card" variant="outlined">
              <Statistic
                title="总销售额"
                value={kpiData.totalSales}
                precision={2}
                valueStyle={{ color: '#3f8600' }}
                prefix="¥"
                suffix={`同比 ${kpiData.salesGrowth > 0 ? '+' : ''}${kpiData.salesGrowth}%`}
              />
            </Card>

            <Card className="kpi-card" variant="outlined">
              <Statistic
                title="订单转化率"
                value={kpiData.conversionRate}
                precision={1}
                valueStyle={{ color: '#1890ff' }}
                suffix="%"
                prefix={<ArrowUpOutlined />}
              />
            </Card>

            <Card className="kpi-card" variant="outlined">
              <Statistic
                title="平均客单价"
                value={kpiData.avgOrderValue}
                precision={2}
                valueStyle={{ color: '#722ed1' }}
                prefix="¥"
              />
            </Card>

            <Card className="kpi-card" variant="outlined">
              <Statistic
                title="库存周转率"
                value={kpiData.inventoryTurnover}
                precision={1}
                valueStyle={{ color: '#eb2f96' }}
              />
            </Card>

            <Card className="kpi-card" variant="outlined">
              <Statistic
                title="订单履行率"
                value={kpiData.otif}
                precision={1}
                valueStyle={{ color: '#faad14' }}
                suffix="%"
              />
            </Card>

            <Card className="kpi-card" variant="outlined">
              <Statistic
                title="供应商评分"
                value={kpiData.supplierScore}
                precision={1}
                valueStyle={{ color: '#52c41a' }}
                suffix="/5"
              />
            </Card>
          </div>
        </div>

        {/* 中部主力图表区域 (50%宽度) */}
        <div className="middle-panel">
          <Title level={4} style={{ marginBottom: 16 }}>数据分析</Title>
          
          {/* 销售趋势图 */}
          <Card className="chart-card" variant="outlined" style={{ marginBottom: 16 }}>
            <div 
              ref={el => chartRefs.current.salesTrend = el} 
              className="chart-container" 
              style={{ height: '300px' }}
            />
          </Card>

          {/* 区域销售分布和品类占比 */}
          <div className="chart-row">
            <Card className="chart-card" variant="outlined" style={{ width: '48%', marginRight: '4%' }}>
              <div 
                ref={el => chartRefs.current.regionalSales = el} 
                className="chart-container" 
                style={{ height: '250px' }}
              />
            </Card>
            <Card className="chart-card" variant="outlined" style={{ width: '48%' }}>
              <div 
                ref={el => chartRefs.current.categoryDistribution = el} 
                className="chart-container" 
                style={{ height: '250px' }}
              />
            </Card>
          </div>

          {/* 区域热力图 */}
          <Card className="chart-card" variant="outlined" style={{ marginTop: 16 }}>
            <div 
              ref={el => chartRefs.current.regionHeatmap = el} 
              className="chart-container" 
              style={{ height: '300px' }}
            />
          </Card>
        </div>

        {/* 右侧实时数据流区域 (25%宽度) */}
        <div className="right-panel">
          <Title level={4} style={{ marginBottom: 16 }}>实时数据流</Title>
          
          {/* 实时销售折线图 */}
          <Card className="chart-card" variant="outlined" style={{ marginBottom: 16 }}>
            <div 
              ref={el => chartRefs.current.realTimeData = el} 
              className="chart-container" 
              style={{ height: '200px' }}
            />
          </Card>

          {/* 实时事件列表 */}
          <Title level={5} style={{ marginBottom: 12 }}>最新事件</Title>
          <List
            size="small"
            dataSource={realTimeEvents}
            renderItem={item => (
              <List.Item
                key={item.id}
                className="event-item"
                avatar={<Avatar icon={<span>{item.type.charAt(0).toUpperCase()}</span>} />}
                extra={<Tag color={item.status === 'success' ? 'green' : item.status === 'warning' ? 'gold' : 'red'}>{item.status}</Tag>}
              >
                <div className="event-content">
                  <div className="event-text">{item.content}</div>
                  <div className="event-time">{item.time}</div>
                </div>
              </List.Item>
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;