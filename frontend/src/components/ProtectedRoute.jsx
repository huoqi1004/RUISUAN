import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

// 保护路由组件，只有登录后才能访问
const ProtectedRoute = ({ element }) => {
  const { isAuthenticated } = useSelector(state => state.user);
  const location = useLocation();

  // 如果已认证，渲染子组件；否则重定向到登录页面
  if (isAuthenticated) {
    return element;
  } else {
    // 保存当前位置，登录后可以重定向回来
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
};

export default ProtectedRoute;