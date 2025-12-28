import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, Row, Col, Form, Select, DatePicker, Button, Typography, Spin, Empty, Tabs, Divider } from 'antd';
import {
  ReloadOutlined,
  DownloadOutlined,
  BarChartOutlined,
  LineChartOutlined,
  SaveOutlined,
  ShareAltOutlined
} from '@ant-design/icons';
import * as echarts from 'echarts';
import { fetchAnalysisData, setTimeRange, setFilters, setSelectedMetric, setCurrentType } from '@/features/analysisSlice';
import dayjs from 'dayjs';
import './index.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const Analysis = () => {
  const dispatch = useDispatch();
  const analysisState = useSelector(state => state.analysis);
  const chartRef = useRef(null);
  const chart = useRef(null);
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('trend');

  // 初始化图表 - 只在组件挂载时执行一次
  useEffect(() => {
    if (chartRef.current) {
      chart.current = echarts.init(chartRef.current);
      renderChart();
      
      // 添加窗口大小变化监听
      const handleResize = () => {
        chart.current?.resize();
      };
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        if (chart.current) {
          chart.current.dispose();
        }
      };
    }
  }, []);

  // 当activeTab变化时，更新analysisState.currentType
  useEffect(() => {
    dispatch(setCurrentType(activeTab));
  }, [activeTab, dispatch]);

  // 监听分析数据或标签页变化，更新图表
  useEffect(() => {
    if (chart.current && analysisState.data) {
      renderChart();
    }
  }, [analysisState.data, activeTab]);

  // 渲染图表
  const renderChart = () => {
    console.log('renderChart called, analysisState.data:', analysisState.data);
    if (!analysisState.data) return;

    let option;

    // 根据当前分析类型渲染不同图表
    switch (activeTab) {
      case 'trend':
        // 处理后端返回的数据结构
        const trendData = analysisState.data.trend;
        const dates = trendData?.dates || [];
        const actualValues = trendData?.actualValues || [];
        
        console.log('Trend data - dates:', dates);
        console.log('Trend data - actualValues:', actualValues);
        
        option = {
          title: {
            text: '趋势分析',
            left: 'center'
          },
          tooltip: {
            trigger: 'axis',
            formatter: '{b}: {c} 元'
          },
          legend: {
            data: ['实际值'],
            top: 30
          },
          xAxis: {
            type: 'category',
            data: dates
          },
          yAxis: {
            type: 'value',
            name: '金额（元）'
          },
          series: [
            {
              name: '实际值',
              data: actualValues,
              type: 'line',
              smooth: true,
              itemStyle: {
                color: '#1890ff'
              }
            }
          ]
        };
        break;
      default:
        option = {
          title: {
            text: '分析结果',
            left: 'center'
          },
          tooltip: {
            trigger: 'axis'
          },
          xAxis: {
            type: 'category',
            data: []
          },
          yAxis: {
            type: 'value'
          },
          series: [{
            data: [],
            type: 'line'
          }]
        };
    }

    // 确保图表实例存在且未被销毁
    if (chart.current) {
      console.log('Setting chart option:', option);
      chart.current.setOption(option);
    } else {
      console.error('Chart instance is null');
    }
  };

  // 提交分析请求
  const handleSubmit = (values) => {
    const { timeRange, filters, metric } = values;
    dispatch(setTimeRange({
      start: timeRange[0].toISOString(),
      end: timeRange[1].toISOString()
    }));
    dispatch(setFilters(filters || {}));
    dispatch(setSelectedMetric(metric || 'sales'));
    
    dispatch(fetchAnalysisData({
      type: activeTab,
      params: {
        metric: metric || 'sales',
        timeRange: {
          start: timeRange[0].toISOString(),
          end: timeRange[1].toISOString()
        },
        filters: filters || {}
      }
    }));
  };

  // 刷新数据
  const handleRefresh = () => {
    const values = form.getFieldsValue();
    handleSubmit(values);
  };

  // 下载数据
  const handleDownload = () => {
    // 实现数据下载逻辑
    console.log('下载数据');
  };

  // 保存分析配置
  const handleSaveConfig = () => {
    // 实现保存分析配置逻辑
    console.log('保存分析配置');
  };

  // 分享分析报告
  const handleShareReport = () => {
    // 实现分享分析报告逻辑
    console.log('分享分析报告');
  };

  // 切换图表类型
  const handleChartTypeChange = (type) => {
    // 实现图表类型切换逻辑
    console.log('切换图表类型:', type);
  };

  // 切换分析类型
  const handleTabChange = (key) => {
    setActiveTab(key);
  };

  return (
    <div className="analysis-container">
      {/* 页面标题 */}
      <div className="analysis-header">
        <Title level={3} style={{ margin: 0 }}>分析结果</Title>
        <Text type="secondary">深入分析数据，获取洞察</Text>
      </div>

      {/* 顶部导航：切换分析类型 */}
      <div className="analysis-tabs">
        <Tabs 
          activeKey={activeTab} 
          onChange={handleTabChange} 
          size="large"
          items={[
            { key: 'trend', label: '趋势分析' }
          ]}
        />
      </div>

      <Row gutter={16}>
        {/* 左侧配置面板 */}
        <Col span={6}>
          <Card title="分析配置" variant="outlined" className="config-card">
            <Form
              form={form}
              layout="vertical"
              initialValues={{
                timeRange: [
                  dayjs().subtract(30, 'day'),
                  dayjs()
                ],
                metric: 'sales',
                filters: {
                  region: [],
                  category: [],
                  supplier: []
                }
              }}
              onFinish={handleSubmit}
            >
              <Form.Item
                name="metric"
                label="指标"
                rules={[{ required: true, message: '请选择分析指标' }]}
              >
                <Select placeholder="选择指标">
                  <Option value="sales">销售额</Option>
                  <Option value="inventory_turnover">库存周转率</Option>
                  <Option value="order_fulfillment_cycle">订单履行周期</Option>
                  <Option value="conversion_rate">成交转化率</Option>
                  <Option value="traffic">客流量</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="timeRange"
                label="时间范围"
                rules={[{ required: true, message: '请选择时间范围' }]}
              >
                <RangePicker style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                name={['filters', 'region']}
                label="区域"
              >
                <Select mode="multiple" placeholder="选择区域">
                  <Option value="华东">华东</Option>
                  <Option value="华北">华北</Option>
                  <Option value="华南">华南</Option>
                  <Option value="华中">华中</Option>
                  <Option value="西南">西南</Option>
                  <Option value="西北">西北</Option>
                  <Option value="东北">东北</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name={['filters', 'category']}
                label="品类"
              >
                <Select mode="multiple" placeholder="选择品类">
                  <Option value="electronics">电子产品</Option>
                  <Option value="clothing">服装</Option>
                  <Option value="home">家居</Option>
                  <Option value="food">食品</Option>
                  <Option value="books">图书</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name={['filters', 'supplier']}
                label="供应商"
              >
                <Select mode="multiple" placeholder="选择供应商">
                  <Option value="supplier1">供应商1</Option>
                  <Option value="supplier2">供应商2</Option>
                  <Option value="supplier3">供应商3</Option>
                  <Option value="supplier4">供应商4</Option>
                </Select>
              </Form.Item>

              <Form.Item style={{ marginBottom: 0 }}>
                <Button type="primary" htmlType="submit" loading={analysisState.loading} block>
                  执行分析
                </Button>
              </Form.Item>
            </Form>
          </Card>

          {/* 分析结果概览 */}
          <Card title="结果概览" variant="outlined" className="result-overview-card" style={{ marginTop: 16 }}>
            {analysisState.data ? (
              <div className="result-overview">
                {activeTab === 'trend' && (
                  <>
                    <div className="overview-item">
                      <Text type="secondary">总趋势</Text>
                      <Title level={4} style={{ margin: '5px 0' }}>
                        {analysisState.data?.trend?.overallTrend === 'up' ? '上升' : '下降'}
                      </Title>
                    </div>
                    <div className="overview-item">
                      <Text type="secondary">增长率</Text>
                      <Title level={4} style={{ margin: '5px 0', color: '#52c41a' }}>
                        {analysisState.data?.trend?.growthRate || 0}%
                      </Title>
                    </div>
                    <div className="overview-item">
                      <Text type="secondary">预测准确率</Text>
                      <Title level={4} style={{ margin: '5px 0', color: '#1890ff' }}>
                        {analysisState.data?.trend?.accuracy || 0}%
                      </Title>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Empty description="暂无分析结果" />
            )}
          </Card>
        </Col>

        {/* 右侧图表区域 */}
        <Col span={18}>
          <Card
            variant="outlined"
            className="chart-card"
            extra={
              <div className="chart-actions">
                <Button
                  type="text"
                  icon={<BarChartOutlined />}
                  onClick={() => handleChartTypeChange('bar')}
                  style={{ marginRight: 8 }}
                >
                  柱状图
                </Button>
                <Button
                  type="text"
                  icon={<LineChartOutlined />}
                  onClick={() => handleChartTypeChange('line')}
                  style={{ marginRight: 8 }}
                >
                  折线图
                </Button>
                <Button
                  type="text"
                  icon={<ReloadOutlined />}
                  onClick={handleRefresh}
                  loading={analysisState.loading}
                  style={{ marginRight: 8 }}
                >
                  刷新
                </Button>
                <Button
                  type="text"
                  icon={<DownloadOutlined />}
                  onClick={handleDownload}
                  style={{ marginRight: 8 }}
                >
                  下载
                </Button>
                <Button
                  type="text"
                  icon={<SaveOutlined />}
                  onClick={handleSaveConfig}
                  style={{ marginRight: 8 }}
                >
                  保存配置
                </Button>
                <Button
                  type="text"
                  icon={<ShareAltOutlined />}
                  onClick={handleShareReport}
                >
                  分享
                </Button>
              </div>
            }
          >
            {analysisState.loading ? (
              <div className="chart-loading">
                <Spin size="large" />
                <Text type="secondary">数据分析中...</Text>
              </div>
            ) : analysisState.data ? (
              <div ref={chartRef} className="chart-container" />
            ) : (
              <Empty description="请选择分析参数并执行分析" />
            )}
          </Card>

          {/* 分析解释 */}
          {analysisState.data && (
            <Card
              title="分析解释" 
              variant="outlined"
              className="analysis-explanation-card"
              style={{ marginTop: 16 }}
            >
              <Text>{analysisState.data?.explanation || '暂无分析解释'}</Text>
            </Card>
          )}
        </Col>
      </Row>

      {/* 底部操作区 */}
      <div className="analysis-footer">
        <Divider />
        <div className="footer-actions">
          <Button type="primary" icon={<DownloadOutlined />} style={{ marginRight: 8 }}>
            导出分析结果
          </Button>
          <Button type="default" icon={<SaveOutlined />} style={{ marginRight: 8 }}>
            保存分析配置
          </Button>
          <Button type="default" icon={<ShareAltOutlined />}>
            分享分析报告
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Analysis;
