import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, Row, Col, Typography, Button, Input, Select, Switch, Slider, Radio, Upload, Space, Divider, Form, message } from 'antd';
import { SaveOutlined, DownloadOutlined, UploadOutlined, UserOutlined, LockOutlined, MailOutlined, BellOutlined, DatabaseOutlined, CloudOutlined } from '@ant-design/icons';
import { updateSettings, resetSettings, exportSettings, importSettings, fetchSettings } from '@/features/settingsSlice';
import './index.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { Item: FormItem } = Form;

const Settings = () => {
  const dispatch = useDispatch();
  const settingsState = useSelector(state => state.settings);
  const [form] = Form.useForm();

  // 初始化设置表单
  useEffect(() => {
    // 获取设置
    dispatch(fetchSettings());
  }, [dispatch]);

  // 当设置变化时更新表单
  useEffect(() => {
    if (settingsState.settings) {
      form.setFieldsValue(settingsState.settings);
    }
  }, [settingsState.settings, form]);

  // 处理表单提交
  const handleSubmit = (values) => {
    dispatch(updateSettings(values));
    message.success('设置已保存');
  };

  // 处理设置重置
  const handleReset = () => {
    dispatch(resetSettings());
    message.success('设置已重置为默认值');
  };

  // 处理设置导出
  const handleExport = () => {
    dispatch(exportSettings());
    message.success('设置已导出');
  };

  // 处理设置导入
  const handleImport = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const settings = JSON.parse(e.target.result);
        dispatch(importSettings(settings));
        form.setFieldsValue(settings);
        message.success('设置已导入');
      } catch (error) {
        message.error('导入失败：无效的设置文件');
      }
    };
    reader.readAsText(file);
    return false; // 阻止自动上传
  };

  return (
    <div className="settings-page">
      {/* 顶部导航 */}
      <div className="page-header">
        <Title level={3} style={{ margin: 0 }}>系统设置</Title>
        <Text type="secondary">配置系统参数和用户偏好</Text>
      </div>

      {/* 设置表单 */}
      <Form
        form={form}
        onFinish={handleSubmit}
        layout="vertical"
        className="settings-form"
      >
        <Card title="用户配置" variant="outlined" className="settings-card">
          <Row gutter={16}>
            <Col span={12}>
              <FormItem
                name="username"
                label="用户名"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input prefix={<UserOutlined />} placeholder="请输入用户名" />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="email"
                label="电子邮箱"
                rules={[{ required: true, type: 'email', message: '请输入有效的电子邮箱' }]}
              >
                <Input prefix={<MailOutlined />} placeholder="请输入电子邮箱" />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="password"
                label="密码"
                rules={[{ required: false, message: '请输入密码' }]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="confirmPassword"
                label="确认密码"
                dependencies={['password']}
                rules={[
                  {
                    required: false,
                    message: '请确认密码',
                  },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('两次输入密码不一致'));
                    },
                  }),
                ]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="请确认密码" />
              </FormItem>
            </Col>
          </Row>
        </Card>

        <Divider />

        <Card title="通知设置" variant="outlined" className="settings-card">
          <Row gutter={16}>
            <Col span={12}>
              <FormItem
                name="emailNotifications"
                label="邮件通知"
                valuePropName="checked"
              >
                <Switch />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="smsNotifications"
                label="短信通知"
                valuePropName="checked"
              >
                <Switch />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="pushNotifications"
                label="推送通知"
                valuePropName="checked"
              >
                <Switch />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="notificationFrequency"
                label="通知频率"
                rules={[{ required: true, message: '请选择通知频率' }]}
              >
                <Select placeholder="请选择通知频率">
                  <Option value="real-time">实时</Option>
                  <Option value="daily">每日</Option>
                  <Option value="weekly">每周</Option>
                  <Option value="monthly">每月</Option>
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                name="notificationPreferences"
                label="通知偏好"
              >
                <Select mode="multiple" placeholder="请选择通知偏好">
                  <Option value="sales-alerts">销售警报</Option>
                  <Option value="inventory-alerts">库存警报</Option>
                  <Option value="prediction-updates">预测更新</Option>
                  <Option value="system-updates">系统更新</Option>
                  <Option value="analysis-results">分析结果</Option>
                </Select>
              </FormItem>
            </Col>
          </Row>
        </Card>

        <Divider />

        <Card title="系统配置" variant="outlined" className="settings-card">
          <Row gutter={16}>
            <Col span={12}>
              <FormItem
                name="language"
                label="语言"
                rules={[{ required: true, message: '请选择语言' }]}
              >
                <Select placeholder="请选择语言">
                  <Option value="zh-CN">中文(简体)</Option>
                  <Option value="en-US">English</Option>
                  <Option value="ja-JP">日本語</Option>
                  <Option value="ko-KR">한국어</Option>
                </Select>
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="timezone"
                label="时区"
                rules={[{ required: true, message: '请选择时区' }]}
              >
                <Select placeholder="请选择时区">
                  <Option value="Asia/Shanghai">Asia/Shanghai (UTC+8)</Option>
                  <Option value="UTC">UTC</Option>
                  <Option value="America/New_York">America/New_York (UTC-5)</Option>
                  <Option value="Europe/London">Europe/London (UTC+0)</Option>
                </Select>
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="dateFormat"
                label="日期格式"
                rules={[{ required: true, message: '请选择日期格式' }]}
              >
                <Select placeholder="请选择日期格式">
                  <Option value="YYYY-MM-DD">YYYY-MM-DD</Option>
                  <Option value="MM/DD/YYYY">MM/DD/YYYY</Option>
                  <Option value="DD/MM/YYYY">DD/MM/YYYY</Option>
                </Select>
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="timeFormat"
                label="时间格式"
                rules={[{ required: true, message: '请选择时间格式' }]}
              >
                <Radio.Group>
                  <Radio value="12h">12小时制</Radio>
                  <Radio value="24h">24小时制</Radio>
                </Radio.Group>
              </FormItem>
            </Col>
          </Row>
        </Card>

        <Divider />

        <Card title="数据配置" variant="outlined" className="settings-card">
          <Row gutter={16}>
            <Col span={12}>
              <FormItem
                name="dataRefreshInterval"
                label="数据刷新间隔(秒)"
                rules={[{ required: true, message: '请输入数据刷新间隔' }]}
              >
                <Slider min={10} max={300} step={5} />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="dataRetentionDays"
                label="数据保留天数"
                rules={[{ required: true, message: '请输入数据保留天数' }]}
              >
                <Slider min={7} max={365} step={7} />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="autoSaveAnalysis"
                label="自动保存分析结果"
                valuePropName="checked"
              >
                <Switch />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="analysisResultLimit"
                label="分析结果保留数量"
                rules={[{ required: true, message: '请输入分析结果保留数量' }]}
              >
                <Select placeholder="请选择分析结果保留数量">
                  <Option value="10">10</Option>
                  <Option value="20">20</Option>
                  <Option value="50">50</Option>
                  <Option value="100">100</Option>
                  <Option value="unlimited">无限制</Option>
                </Select>
              </FormItem>
            </Col>
          </Row>
        </Card>

        <Divider />

        <Card title="AI配置" variant="outlined" className="settings-card">
          <Row gutter={16}>
            <Col span={12}>
              <FormItem
                name="aiProvider"
                label="AI提供商"
                rules={[{ required: true, message: '请选择AI提供商' }]}
              >
                <Select placeholder="请选择AI提供商">
                  <Option value="deepseek">DeepSeek</Option>
                  <Option value="openai">OpenAI</Option>
                  <Option value="anthropic">Anthropic</Option>
                  <Option value="baidu">百度文心一言</Option>
                  <Option value="alibaba">阿里巴巴通义千问</Option>
                  <Option value="tencent">腾讯混元大模型</Option>
                </Select>
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="aiModel"
                label="AI模型"
                rules={[{ required: true, message: '请选择AI模型' }]}
              >
                <Select placeholder="请选择AI模型">
                  <Option value="deepseek-reasoner">DeepSeek Reasoner</Option>
                  <Option value="deepseek-chat">DeepSeek Chat</Option>
                  <Option value="gpt-4">GPT-4</Option>
                  <Option value="gpt-3.5-turbo">GPT-3.5 Turbo</Option>
                  <Option value="claude-3">Claude 3</Option>
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                name="aiApiKey"
                label="API密钥"
                rules={[{ required: true, message: '请输入API密钥' }]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="请输入API密钥" />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                name="aiBaseUrl"
                label="API基础URL"
                rules={[{ required: true, message: '请输入API基础URL' }]}
              >
                <Input prefix={<CloudOutlined />} placeholder="请输入API基础URL" />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="aiTemperature"
                label="温度系数"
                rules={[{ required: true, message: '请输入温度系数' }]}
              >
                <Slider min={0} max={1} step={0.1} />
              </FormItem>
            </Col>
            <Col span={12}>
              <FormItem
                name="aiMaxTokens"
                label="最大令牌数"
                rules={[{ required: true, message: '请输入最大令牌数' }]}
              >
                <Select placeholder="请选择最大令牌数">
                  <Option value="1000">1000</Option>
                  <Option value="2000">2000</Option>
                  <Option value="4000">4000</Option>
                  <Option value="8000">8000</Option>
                  <Option value="16000">16000</Option>
                </Select>
              </FormItem>
            </Col>
          </Row>
        </Card>

        <Divider />

        <div className="settings-actions">
          <Space>
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
              保存设置
            </Button>
            <Button danger onClick={handleReset}>
              重置设置
            </Button>
            <Button onClick={handleExport} icon={<DownloadOutlined />}>
              导出设置
            </Button>
            <Upload
              beforeUpload={handleImport}
              showUploadList={false}
            >
              <Button icon={<UploadOutlined />}>
                导入设置
              </Button>
            </Upload>
          </Space>
        </div>
      </Form>
    </div>
  );
};

export default Settings;