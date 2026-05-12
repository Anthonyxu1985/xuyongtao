// services/api.js - API 接口服务层
const { get, post, put, del } = require('../utils/request');

// ============ 用户模块 ============

/** 微信登录 */
const wechatLogin = (code) => post('/user/login', { code });

// ============ 课程模块 ============

/** 获取课程列表 */
const getCourseList = (params) => get('/courses', params);

/** 获取课程详情 */
const getCourseDetail = (id) => get(`/courses/${id}`);

// ============ 预约模块 ============

/** 创建预约 */
const createBooking = (data) => post('/bookings', data);

/** 获取预约列表 */
const getBookingList = (params) => get('/bookings', params);

/** 取消预约 */
const cancelBooking = (id) => post(`/bookings/${id}/cancel`);

// ============ 管理端 ============

/** 管理员登录 */
const adminLogin = (data) => post('/admin/login', data);

/** 创建课程（管理端） */
const adminCreateCourse = (data) => post('/courses', data);

/** 更新课程（管理端） */
const adminUpdateCourse = (id, data) => put(`/courses/${id}`, data);

/** 删除课程（管理端） */
const adminDeleteCourse = (id) => del(`/courses/${id}`);

module.exports = {
  wechatLogin,
  getCourseList,
  getCourseDetail,
  createBooking,
  getBookingList,
  cancelBooking,
  adminLogin,
  adminCreateCourse,
  adminUpdateCourse,
  adminDeleteCourse
};
