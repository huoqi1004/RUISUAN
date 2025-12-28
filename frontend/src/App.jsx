import React, { useState } from 'react';
import { Layout, Menu, theme } from 'antd';
import { Route, Routes, useNavigate, useLocation } from 'react-router-dom';
import { 
  DashboardOutlined, 
  BarChartOutlined, 
  SettingOutlined,
  MessageOutlined
} from '@ant-design/icons';
import { useSelector } from 'react-redux';
import Dashboard from '@pages/Dashboard';
import Analysis from '@pages/Analysis';
import Settings from '@pages/Settings';
import CommandInput from '@pages/CommandInput';
import Login from '@pages/Login';
import Register from '@pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

const { Header, Content, Sider } = Layout;

const App = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useSelector(state => state.user);
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  // 根据当前路由设置选中菜单项
  const getSelectedKey = () => {
    const path = location.pathname;
    if (path === '/') return '1';
    if (path.startsWith('/analysis')) return '2';
    if (path.startsWith('/command')) return '3';
    if (path.startsWith('/settings')) return '4';
    return '1';
  };

  // 菜单配置
  const menuItems = [
    {
      key: '1',
      icon: <DashboardOutlined />,
      label: '仪表盘',
      onClick: () => navigate('/')
    },
    {
      key: '2',
      icon: <BarChartOutlined />,
      label: '趋势分析',
      onClick: () => navigate('/analysis')
    },
    {
      key: '3',
      icon: <MessageOutlined />,
      label: '自然语言指令',
      onClick: () => navigate('/command')
    },
    {
      key: '4',
      icon: <SettingOutlined />,
      label: '系统设置',
      onClick: () => navigate('/settings')
    }
  ];

  return (
    <Routes>
      {/* 公共路由 - 无需登录 */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* 受保护路由 - 需要登录 */}
      <Route 
        path="/*" 
        element={
          <ProtectedRoute 
            element={
              <Layout style={{ minHeight: '100vh' }}>
                <Sider collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)}>
                  <div className="logo">睿算中枢</div>
                  <Menu 
                    theme="dark" 
                    mode="inline" 
                    selectedKeys={[getSelectedKey()]}
                    items={menuItems}
                  />
                </Sider>
                <Layout>
                  <Header style={{ padding: 0, background: colorBgContainer }} />
                  <Content style={{ margin: '0 16px' }}>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/analysis" element={<Analysis />} />
                      <Route path="/command" element={<CommandInput />} />
                      <Route path="/settings" element={<Settings />} />
                    </Routes>
                  </Content>
                </Layout>
              </Layout>
            } 
          /> 
        } 
      />
    </Routes>
  );
};

export default App;
