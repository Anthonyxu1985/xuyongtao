// utils/request.js - 网络请求封装
const app = getApp();

/**
 * 统一请求方法
 * @param {string} url - 接口地址（相对路径，如 /courses）
 * @param {string} method - 请求方法
 * @param {object} data - 请求数据
 * @param {object} options - 其他选项
 */
const request = (url, method = 'GET', data = {}, options = {}) => {
  return new Promise((resolve, reject) => {
    const token = app.globalData.token || wx.getStorageSync('token');

    wx.request({
      url: `${app.globalData.baseUrl}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        ...options.header
      },
      success(res) {
        const { statusCode, data: resData } = res;

        // HTTP 状态码检查
        if (statusCode === 200) {
          // 业务状态码检查
          if (resData.code === 0) {
            resolve(resData.data);
          } else if (resData.code === 401) {
            // Token 过期，需要重新登录
            handleTokenExpired();
            reject(new Error(resData.message || '登录已过期'));
          } else {
            // 业务错误
            wx.showToast({
              title: resData.message || '请求失败',
              icon: 'none',
              duration: 2000
            });
            reject(new Error(resData.message));
          }
        } else {
          wx.showToast({
            title: '网络异常，请稍后重试',
            icon: 'none'
          });
          reject(new Error(`HTTP ${statusCode}`));
        }
      },
      fail(err) {
        wx.showToast({
          title: '网络连接失败',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
};

// Token 过期处理
const handleTokenExpired = () => {
  app.clearLoginInfo();
  wx.showModal({
    title: '提示',
    content: '登录已过期，请重新登录',
    showCancel: false,
    success() {
      wx.reLaunch({ url: '/pages/index/index' });
    }
  });
};

// 快捷方法
const get = (url, data, options) => request(url, 'GET', data, options);
const post = (url, data, options) => request(url, 'POST', data, options);
const put = (url, data, options) => request(url, 'PUT', data, options);
const del = (url, data, options) => request(url, 'DELETE', data, options);

module.exports = {
  request,
  get,
  post,
  put,
  del
};
