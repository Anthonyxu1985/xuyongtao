// src/views/login/LoginPage.jsx - 管理端登录页
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { adminLogin } from '../../api';

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const result = await adminLogin(values);
      localStorage.setItem('admin_token', result.token);
      localStorage.setItem('admin_info', JSON.stringify(result.admin));
      message.success('登录成功');
      navigate('/dashboard');
    } catch (err) {
      // 错误已在拦截器中处理
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      minHeight: '100vh', background: 'linear-gradient(135deg, #FF6B35, #FF8C5A)'
    }}>
      <Card style={{ width: 400, borderRadius: 12, boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 32, color: '#1A1A1A' }}>
          课程预约管理后台
        </h2>
        <Form onFinish={onFinish} size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input prefix={<UserOutlined />} placeholder="用户名" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block
              style={{ background: '#FF6B35', borderColor: '#FF6B35', borderRadius: 8, height: 44 }}>
              登 录
            </Button>
          </Form.Item>
        </Form>
        <p style={{ textAlign: 'center', color: '#999', fontSize: 12 }}>
          默认账号：admin / admin123
        </p>
      </Card>
    </div>
  );
};

export default LoginPage;
