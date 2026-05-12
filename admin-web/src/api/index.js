// src/api/index.js - API 接口
import request from './request';

// ============ 认证 ============
export const adminLogin = (data) => request.post('/admin/login', data);
export const getAdminInfo = () => request.get('/admin/info');

// ============ 课程管理 ============
export const getCourseList = (params) => request.get('/courses', { params });
export const getCourseDetail = (id) => request.get(`/courses/${id}`);
export const createCourse = (data) => request.post('/courses', data);
export const updateCourse = (id, data) => request.put(`/courses/${id}`, data);
export const deleteCourse = (id) => request.delete(`/courses/${id}`);

// ============ 预约管理 ============
export const getBookingList = (params) => request.get('/bookings', { params });
export const cancelBooking = (id) => request.post(`/bookings/${id}/cancel`);

// ============ 用户管理 ============
export const getUserList = (params) => request.get('/users', { params });
