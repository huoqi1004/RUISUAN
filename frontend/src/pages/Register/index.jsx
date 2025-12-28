import React from 'react';
import { Form, Input, Button, Card, Typography, message, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../features/userSlice';
import './index.css';

const { Title } = Typography;

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.user);

  // 处理注册表单提交
  const handleRegister = async (values) => {
    try {
      // 移除confirmPassword字段，因为后端不需要
      const { confirmPassword, ...registerData } = values;
      await dispatch(register(registerData)).unwrap();
      message.success('注册成功，请登录');
      navigate('/login');
    } catch (err) {
      message.error(err || '注册失败，请稍后重试');
    }
  };

  return (
    <div className="register-container">
      <Row align="middle" justify="center" className="register-content">
        <Col xs={24} sm={20} md={16} lg={12} xl={8}>
          <Card className="register-card">
            <div className="register-header">
              <Title level={2}>睿算中枢</Title>
              <Title level={4} type="secondary">注册账号</Title>
            </div>
            <Form
              name="register-form"
              initialValues={{ remember: true }}
              onFinish={handleRegister}
              layout="vertical"
            >
              <Form.Item
                name="username"
                rules={[
                  { required: true, message: '请输入用户名' },
                  { min: 4, message: '用户名长度不能少于4个字符' },
                  { max: 20, message: '用户名长度不能超过20个字符' }
                ]}
                label="用户名"
              >
                <Input
                  prefix={<UserOutlined className="site-form-item-icon" />}
                  placeholder="请输入用户名"
                  autoComplete="username"
                />
              </Form.Item>
              <Form.Item
                name="email"
                rules={[
                  { required: true, message: '请输入邮箱' },
                  { type: 'email', message: '请输入正确的邮箱格式' }
                ]}
                label="邮箱"
              >
                <Input
                  prefix={<MailOutlined className="site-form-item-icon" />}
                  placeholder="请输入邮箱"
                  autoComplete="email"
                />
              </Form.Item>
              <Form.Item
                name="password"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, message: '密码长度不能少于6个字符' }
                ]}
                label="密码"
              >
                <Input.Password
                  prefix={<LockOutlined className="site-form-item-icon" />}
                  placeholder="请输入密码"
                  autoComplete="new-password"
                />
              </Form.Item>
              <Form.Item
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  { required: true, message: '请确认密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('两次输入的密码不一致'));
                    },
                  }),
                ]}
                label="确认密码"
              >
                <Input.Password
                  prefix={<LockOutlined className="site-form-item-icon" />}
                  placeholder="请确认密码"
                  autoComplete="new-password"
                />
              </Form.Item>
              <Form.Item className="register-button-group">
                <Button type="primary" htmlType="submit" loading={loading} block>
                  注册
                </Button>
                <div className="register-login-link">
                  已有账号？
                  <Link to="/login" className="login-link">
                    <ArrowLeftOutlined /> 返回登录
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

export default Register;