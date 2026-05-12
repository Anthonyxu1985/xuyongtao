// src/api/request.js - 管理端请求封装
import axios from 'axios';
import { message } from 'antd';

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

// 请求拦截器：自动带上 Token
request.interceptors.request.use(config => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：统一处理错误
request.interceptors.response.use(
  response => {
    const { code, data, message: msg } = response.data;
    if (code === 0) return data;
    if (code === 401) {
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
      return Promise.reject(new Error('登录已过期'));
    }
    message.error(msg || '请求失败');
    return Promise.reject(new Error(msg));
  },
  error => {
    message.error(error.message || '网络异常');
    return Promise.reject(error);
  }
);

export default request;
