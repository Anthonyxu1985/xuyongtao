// src/App.jsx - 管理端主应用
import { Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { Layout, Menu } from 'antd';
import { BookOutlined, CalendarOutlined, UserOutlined, DashboardOutlined } from '@ant-design/icons';
import LoginPage from './views/login/LoginPage';
import CoursePage from './views/course/CoursePage';

const { Header, Sider, Content } = Layout;

// 简易鉴权
const useAuth = () => {
  const token = localStorage.getItem('admin_token');
  return !!token;
};

// 需要鉴权的布局
const AdminLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const menuItems = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: '数据看板' },
    { key: '/courses', icon: <BookOutlined />, label: '课程管理' },
    { key: '/bookings', icon: <CalendarOutlined />, label: '预约管理' },
    { key: '/users', icon: <UserOutlined />, label: '用户列表' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}
        style={{ background: '#fff' }}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid #f0f0f0' }}>
          <h3 style={{ margin: 0, color: '#FF6B35' }}>{collapsed ? '课' : '课程预约'}</h3>
        </div>
        <Menu mode="inline" defaultSelectedKeys={['/courses']} items={menuItems}
          onClick={({ key }) => window.location.href = key} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', borderBottom: '1px solid #f0f0f0',
          display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <span style={{ color: '#666' }}>管理员：{JSON.parse(localStorage.getItem('admin_info') || '{}').name || 'admin'}</span>
        </Header>
        <Content style={{ margin: 24, background: '#f5f5f5', minHeight: 360 }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

// 路由配置
const App = () => {
  const isAuth = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/courses" element={isAuth ? <AdminLayout><CoursePage /></AdminLayout> : <Navigate to="/login" />} />
      <Route path="/dashboard" element={isAuth ? <AdminLayout><div style={{padding:24,background:'#fff',borderRadius:8}}><h2>数据看板（开发中）</h2><p>预约量、收入统计等数据将在P1阶段实现</p></div></AdminLayout> : <Navigate to="/login" />} />
      <Route path="/bookings" element={isAuth ? <AdminLayout><div style={{padding:24,background:'#fff',borderRadius:8}}><h2>预约管理（开发中）</h2><p>预约列表和签到功能将在P1阶段实现</p></div></AdminLayout> : <Navigate to="/login" />} />
      <Route path="/users" element={isAuth ? <AdminLayout><div style={{padding:24,background:'#fff',borderRadius:8}}><h2>用户列表（开发中）</h2><p>用户管理功能将在P1阶段实现</p></div></AdminLayout> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to={isAuth ? '/courses' : '/login'} />} />
    </Routes>
  );
};

export default App;
