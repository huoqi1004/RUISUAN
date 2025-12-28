import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, Input, Button, Typography, List, Tag, Divider, Spin, AutoComplete, Space, message } from 'antd';
import {
  SendOutlined,
  AudioOutlined,
  PauseCircleOutlined,
  HistoryOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import { fetchAnalysisData } from '@/features/analysisSlice';
import axios from 'axios';
import './index.css';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const CommandInput = () => {
  const dispatch = useDispatch();
  const [command, setCommand] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [inputStatus, setInputStatus] = useState('idle'); // idle, parsing, executing, completed, error
  const [executionResult, setExecutionResult] = useState(null);
  const [recentCommands, setRecentCommands] = useState([
    {
      id: 1,
      content: '分析华东地区最近30天销售额趋势',
      status: 'completed',
      time: '2025-01-15 14:30'
    },
    {
      id: 2,
      content: '预测下季度服装品类销售额',
      status: 'completed',
      time: '2025-01-15 13:45'
    },
    {
      id: 3,
      content: '对比各区域库存周转率',
      status: 'completed',
      time: '2025-01-15 12:10'
    }
  ]);
  const [templates, setTemplates] = useState([
    '分析华东地区最近30天销售额趋势',
    '预测未来90天库存需求',
    '对比不同品类的销售表现',
    '对客户进行聚类分析',
    '分析供应商的交货准时率',
    '查看今天的实时订单数据'
  ]);
  const recognitionRef = useRef(null);

  // 初始化语音识别
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'zh-CN';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setCommand(prev => prev + transcript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('语音识别错误:', event.error);
        setIsListening(false);
        message.error('语音识别失败，请重试');
      };
    }
  }, []);

  // 监听指令输入，提供实时建议
  useEffect(() => {
    if (command.length > 2) {
      // 模拟根据输入内容生成建议
      const filteredTemplates = templates.filter(template => 
        template.includes(command)
      );
      setSuggestions(filteredTemplates);
    } else {
      setSuggestions([]);
    }
  }, [command, templates]);

  // 处理语音输入
  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      message.error('当前浏览器不支持语音识别');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      message.success('开始语音输入...');
    }
  };

  // 简单的指令解析和结果生成函数
  const generateAnalysisResult = (command) => {
    // 转换为小写便于匹配
    const lowerCommand = command.toLowerCase();
    
    // 匹配不同类型的指令
    if (lowerCommand.includes('订单') && lowerCommand.includes('实时')) {
      // 实时订单数据
      return {
        type: 'realTime',
        title: '实时订单数据分析',
        chartUrl: 'https://via.placeholder.com/800x400?text=实时订单数据图',
        summary: `分析结果显示，当前实时订单数为${Math.floor(Math.random() * 100) + 50}单，较昨日同期增长${Math.floor(Math.random() * 20) + 5}%。最近1小时订单量呈现波动上升趋势。`
      };
    } else if (lowerCommand.includes('销售') && lowerCommand.includes('趋势')) {
      // 销售趋势分析
      return {
        type: 'trend',
        title: '销售趋势分析',
        chartUrl: 'https://via.placeholder.com/800x400?text=销售趋势分析图',
        summary: '分析结果显示，过去30天销售额呈现上升趋势，特别是在华东地区表现突出，增长率达到15%。'
      };
    } else if (lowerCommand.includes('预测')) {
      // 预测分析
      return {
        type: 'prediction',
        title: '预测分析',
        chartUrl: 'https://via.placeholder.com/800x400?text=预测分析图',
        summary: `基于历史数据预测，未来90天库存需求预计为${Math.floor(Math.random() * 5000) + 10000}件，建议提前备货以应对需求增长。`
      };
    } else if (lowerCommand.includes('对比')) {
      // 对比分析
      return {
        type: 'comparison',
        title: '对比分析',
        chartUrl: 'https://via.placeholder.com/800x400?text=对比分析图',
        summary: '对比不同品类销售表现显示，电子产品销售额最高，占比达到35%，其次是服装品类，占比25%。'
      };
    } else if (lowerCommand.includes('聚类')) {
      // 聚类分析
      return {
        type: 'clustering',
        title: '聚类分析',
        chartUrl: 'https://via.placeholder.com/800x400?text=聚类分析图',
        summary: '对客户进行聚类分析后，识别出高价值客户、中等价值客户、潜力客户和低价值客户四个群体，可针对不同群体制定差异化营销策略。'
      };
    } else {
      // 默认结果
      return {
        type: 'general',
        title: '数据分析结果',
        chartUrl: 'https://via.placeholder.com/800x400?text=数据分析图',
        summary: `针对指令"${command}"的分析结果显示，相关数据表现良好，建议持续关注关键指标变化。`
      };
    }
  };

  // 处理指令提交
  const handleSubmit = async () => {
    if (!command.trim()) {
      message.warning('请输入指令内容');
      return;
    }

    // 添加到最近使用的指令
    const newCommand = {
      id: Date.now(),
      content: command,
      status: 'executing',
      time: new Date().toLocaleString()
    };

    setRecentCommands(prev => [newCommand, ...prev.slice(0, 9)]);
    setInputStatus('parsing');

    // 模拟解析过程
    setTimeout(() => {
      setInputStatus('executing');
      
      // 先调用AI分析API获取AI的分析结果
      axios.post('/api/ai-analyze', { query: command })
      .then(aiResponse => {
        // 提取AI分析结果
        const aiAnalysisResult = aiResponse.data.result;
        
        // 根据指令类型调用不同的分析API获取图表数据
        let analysisType = 'trend';
        let params = {
          metric: 'sales',
          timeRange: {
            start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            end: new Date().toISOString()
          },
          filters: {}
        };

        // 简单的指令类型判断
        const lowerCommand = command.toLowerCase();
        if (lowerCommand.includes('预测')) {
          analysisType = 'prediction';
        } else if (lowerCommand.includes('对比')) {
          analysisType = 'multiDimension';
        } else if (lowerCommand.includes('聚类')) {
          analysisType = 'clustering';
        } else if (lowerCommand.includes('实时')) {
          analysisType = 'trend';
        }

        // 调用Redux action发起分析请求获取图表数据
        return dispatch(fetchAnalysisData({
          type: analysisType,
          params: params
        })).unwrap()
        .then(chartResponse => {
          // 使用后端API返回的真实分析结果
          setExecutionResult({
            id: Date.now(),
            command: command,
            result: {
              type: analysisType,
              title: `${analysisType === 'trend' ? '趋势分析' : 
                     analysisType === 'prediction' ? '预测分析' : 
                     analysisType === 'multiDimension' ? '多维度分析' : '聚类分析'}结果`,
              chartUrl: 'https://via.placeholder.com/800x400?text=数据分析图',
              summary: aiAnalysisResult || (chartResponse.explanation || `针对指令"${command}"的分析结果显示，相关数据表现良好，建议持续关注关键指标变化。`)
            },
            status: 'completed',
            time: new Date().toLocaleString()
          });
          setInputStatus('completed');
        })
        .catch(chartError => {
          console.error('图表数据请求失败:', chartError);
          // 只使用AI分析结果，不显示图表
          setExecutionResult({
            id: Date.now(),
            command: command,
            result: {
              type: 'general',
              title: 'AI分析结果',
              chartUrl: 'https://via.placeholder.com/800x400?text=数据分析图',
              summary: aiAnalysisResult
            },
            status: 'completed',
            time: new Date().toLocaleString()
          });
          setInputStatus('completed');
        })
      })
      .catch(aiError => {
        console.error('AI分析请求失败:', aiError);
        // 使用本地生成的结果作为回退
        const result = generateAnalysisResult(command);
        setExecutionResult({
          id: Date.now(),
          command: command,
          result: result,
          status: 'completed',
          time: new Date().toLocaleString()
        });
        setInputStatus('completed');
        message.error('AI分析请求失败，使用本地模拟结果');
      });
    }, 500);
  };

  // 处理模板选择
  const handleTemplateSelect = (template) => {
    setCommand(template);
    setSuggestions([]);
  };

  // 处理最近指令选择
  const handleRecentCommandSelect = (recentCommand) => {
    setCommand(recentCommand.content);
    setSuggestions([]);
  };

  // 获取状态显示文本和图标
  const getStatusInfo = () => {
    switch (inputStatus) {
      case 'parsing':
        return { text: '正在解析指令...', icon: <ClockCircleOutlined />, color: 'blue' };
      case 'executing':
        return { text: '正在执行分析...', icon: <Spin />, color: 'orange' };
      case 'completed':
        return { text: '分析完成', icon: <CheckCircleOutlined />, color: 'green' };
      case 'error':
        return { text: '执行失败', icon: <CloseCircleOutlined />, color: 'red' };
      default:
        return { text: '请输入自然语言指令', icon: null, color: 'gray' };
    }
  };

  // 格式化分析报告的函数
  const formatAnalysisReport = (report) => {
    if (!report) return null;
    
    // 直接返回处理后的文本，不使用dangerouslySetInnerHTML
    return (
      <div className="formatted-report-content">
        {report.split(/\s*#*#*#*\s*/).map((paragraph, index) => {
          if (!paragraph.trim()) return null;
          
          // 检查是否为标题
          if (paragraph.match(/^\d+\.\s*[\u4e00-\u9fa5]+/)) {
            return (
              <div key={index} className="report-section">
                {paragraph.split(/\*\*(.*?)\*\*/).map((part, pIndex) => {
                  if (pIndex % 2 === 1) {
                    return <strong key={pIndex} className="highlight-text">{part}</strong>;
                  }
                  return part;
                })}
              </div>
            );
          }
          
          // 检查是否为二级标题
          if (paragraph.match(/^\d+\.\d+\.\s*[\u4e00-\u9fa5]+/)) {
            return (
              <div key={index} className="report-subsection">
                {paragraph.split(/\*\*(.*?)\*\*/).map((part, pIndex) => {
                  if (pIndex % 2 === 1) {
                    return <strong key={pIndex} className="highlight-text">{part}</strong>;
                  }
                  return part;
                })}
              </div>
            );
          }
          
          // 普通段落
          return (
            <div key={index} className="report-paragraph">
              {paragraph.split(/\*\*(.*?)\*\*/).map((part, pIndex) => {
                if (pIndex % 2 === 1) {
                  return <strong key={pIndex} className="highlight-text">{part}</strong>;
                }
                return part;
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="command-input-container">
      {/* 页面标题 */}
      <div className="command-input-header">
        <Title level={3} style={{ margin: 0 }}>自然语言指令</Title>
        <Text type="secondary">用自然语言表达您的分析需求</Text>
      </div>

      <div className="command-input-content">
        {/* 左侧：指令输入区域 */}
        <div className="left-section">
          <Card title="输入指令" variant="outlined" className="input-card">
            <AutoComplete
              options={suggestions.map(sug => ({ value: sug }))}
              onSelect={setCommand}
              style={{ marginBottom: 16 }}
            >
              <TextArea
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="请输入您的分析指令，例如：分析华东地区最近30天销售额趋势"
                rows={6}
                showCount
                maxLength={500}
                style={{ resize: 'vertical' }}
              />
            </AutoComplete>

            {/* 状态显示 */}
            <div className="input-status" style={{ marginBottom: 16 }}>
              {statusInfo.icon && <span className={`status-icon status-${statusInfo.color}`}>{statusInfo.icon}</span>}
              <Text type={statusInfo.color}>{statusInfo.text}</Text>
            </div>

            {/* 操作按钮 */}
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Button
                type="default"
                icon={isListening ? <PauseCircleOutlined /> : <AudioOutlined />}
                onClick={handleVoiceInput}
                danger={isListening}
              >
                {isListening ? '停止录音' : '语音输入'}
              </Button>
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleSubmit}
                loading={inputStatus === 'parsing' || inputStatus === 'executing'}
                disabled={inputStatus === 'parsing' || inputStatus === 'executing'}
              >
                执行分析
              </Button>
            </Space>
          </Card>

          {/* 指令模板 */}
          <Card title="常用模板" variant="outlined" className="templates-card" style={{ marginTop: 16 }}>
            <List
              size="small"
              dataSource={templates}
              renderItem={(template, index) => (
                <List.Item
                  key={index}
                  className="template-item"
                  onClick={() => handleTemplateSelect(template)}
                >
                  <FileTextOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                  <span className="template-text">{template}</span>
                </List.Item>
              )}
            />
          </Card>
        </div>

        {/* 右侧：结果和历史 */}
        <div className="right-section">
          {/* 执行结果 */}
          {executionResult && (
            <Card title="分析结果" variant="outlined" className="result-card">
              <div className="result-header">
                <Text strong>{executionResult.command}</Text>
                <Tag color={executionResult.status === 'completed' ? 'green' : 'red'}>
                  {executionResult.status === 'completed' ? '已完成' : '失败'}
                </Tag>
              </div>
              <Divider style={{ margin: '12px 0' }} />
              <div className="result-content">
                <div className="formatted-report" style={{ 
                  padding: '16px', 
                  background: '#fafafa', 
                  borderRadius: '8px', 
                  border: '1px solid #e8e8e8',
                  minHeight: '200px'
                }}>
                  {formatAnalysisReport(executionResult.result.summary)}
                </div>
                <div className="result-chart-placeholder" style={{ marginTop: '16px' }}>
                  <img 
                    src={executionResult.result.chartUrl} 
                    alt={executionResult.result.title} 
                    style={{ 
                      width: '100%', 
                      borderRadius: '8px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                </div>
              </div>
            </Card>
          )}

          {/* 最近使用的指令 */}
          <Card title="最近使用" variant="outlined" className="recent-commands-card" style={{ marginTop: 16 }}>
            <List
              size="small"
              dataSource={recentCommands}
              renderItem={(item) => (
                <List.Item
                  key={item.id}
                  className="recent-command-item"
                  onClick={() => handleRecentCommandSelect(item)}
                >
                  <div className="command-item-content">
                    <div className="command-item-header">
                      <HistoryOutlined style={{ marginRight: 8, color: '#faad14' }} />
                      <Text className="command-text">{item.content}</Text>
                    </div>
                    <div className="command-item-footer">
                      <Tag color={
                        item.status === 'completed' ? 'green' : 
                        item.status === 'executing' ? 'orange' : 'gray'
                      }>
                        {item.status === 'completed' ? '已完成' : 
                         item.status === 'executing' ? '执行中' : '已失败'}
                      </Tag>
                      <Text type="secondary" className="command-time">{item.time}</Text>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CommandInput;