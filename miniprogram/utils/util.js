// utils/util.js - 通用工具函数

/**
 * 格式化日期
 * @param {string|Date} date - 日期
 * @param {string} format - 格式（如：YYYY-MM-DD HH:mm）
 */
const formatDate = (date, format = 'YYYY-MM-DD HH:mm') => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const minute = String(d.getMinutes()).padStart(2, '0');

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute);
};

/**
 * 格式化价格（分转元，保留2位小数）
 */
const formatPrice = (price) => {
  return parseFloat(price).toFixed(2);
};

/**
 * 获取预约状态文本
 */
const getBookingStatusText = (status) => {
  const map = {
    1: '待支付',
    2: '待上课',
    3: '已完成',
    4: '已取消',
    5: '已过期'
  };
  return map[status] || '未知';
};

/**
 * 获取预约状态样式类
 */
const getBookingStatusClass = (status) => {
  const map = {
    1: 'tag-primary',
    2: 'tag-success',
    3: 'tag-primary',
    4: 'tag-danger',
    5: 'tag-danger'
  };
  return map[status] || '';
};

/**
 * 判断课程是否已满
 */
const isCourseFull = (course) => {
  return course.available_slots <= 0;
};

/**
 * 计算名额百分比
 */
const getSlotsPercent = (course) => {
  if (!course.total_slots) return 0;
  return Math.round(((course.total_slots - course.available_slots) / course.total_slots) * 100);
};

/**
 * 显示加载中
 */
const showLoading = (title = '加载中...') => {
  wx.showLoading({ title, mask: true });
};

/**
 * 隐藏加载中
 */
const hideLoading = () => {
  wx.hideLoading();
};

/**
 * 显示成功提示
 */
const showSuccess = (title) => {
  wx.showToast({ title, icon: 'success', duration: 1500 });
};

/**
 * 显示错误提示
 */
const showError = (title) => {
  wx.showToast({ title, icon: 'none', duration: 2000 });
};

/**
 * 确认弹窗
 */
const showConfirm = (content, title = '提示') => {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      success(res) {
        resolve(res.confirm);
      }
    });
  });
};

module.exports = {
  formatDate,
  formatPrice,
  getBookingStatusText,
  getBookingStatusClass,
  isCourseFull,
  getSlotsPercent,
  showLoading,
  hideLoading,
  showSuccess,
  showError,
  showConfirm
};
