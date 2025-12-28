import React from 'react';
import { Form, Input, Button, Card, Typography, message, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../../features/userSlice';
import './index.css';

const { Title } = Typography;

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.user);

  // 处理登录表单提交
  const handleLogin = async (values) => {
    try {
      const result = await dispatch(login(values)).unwrap();
      message.success('登录成功');
      navigate('/');
    } catch (err) {
      message.error(err || '登录失败，请检查用户名和密码');
    }
  };

  return (
    <div className="login-container">
      <Row align="middle" justify="center" className="login-content">
        <Col xs={24} sm={20} md={16} lg={12} xl={8}>
          <Card className="login-card">
            <div className="login-header">
              <Title level={2}>睿算中枢</Title>
              <Title level={4} type="secondary">登录系统</Title>
            </div>
            <Form
              name="login-form"
              initialValues={{ remember: true }}
              onFinish={handleLogin}
              layout="vertical"
            >
              <Form.Item
                name="username"
                rules={[{ required: true, message: '请输入用户名' }]}
                label="用户名"
              >
                <Input
                  prefix={<UserOutlined className="site-form-item-icon" />}
                  placeholder="请输入用户名"
                  autoComplete="username"
                />
              </Form.Item>
              <Form.Item
                name="password"
                rules={[{ required: true, message: '请输入密码' }]}
                label="密码"
              >
                <Input.Password
                  prefix={<LockOutlined className="site-form-item-icon" />}
                  placeholder="请输入密码"
                  autoComplete="current-password"
                />
              </Form.Item>
              <Form.Item className="login-button-group">
                <Button type="primary" htmlType="submit" loading={loading} block>
                  登录
                </Button>
                <div className="login-register-link">
                  还没有账号？
                  <Link to="/register" className="register-link">
                    立即注册 <ArrowRightOutlined />
                  </Link>
                </div>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Login;