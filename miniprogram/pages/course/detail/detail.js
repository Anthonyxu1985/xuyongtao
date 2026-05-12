// pages/course/detail/detail.js - 课程详情
const api = require('../../../services/api');
const util = require('../../../util');

Page({
  data: {
    course: null,
    loading: true,
    isFull: false
  },

  onLoad(options) {
    const { id } = options;
    if (id) {
      this.courseId = id;
      this.loadCourseDetail();
    }
  },

  // 加载课程详情
  async loadCourseDetail() {
    util.showLoading('加载中');
    try {
      const course = await api.getCourseDetail(this.courseId);
      
      this.setData({
        course: {
          ...course,
          price_formatted: util.formatPrice(course.price),
          start_time_formatted: util.formatDate(course.start_time, 'YYYY年MM月DD日 HH:mm'),
          end_time_formatted: util.formatDate(course.end_time, 'HH:mm'),
          slots_percent: util.getSlotsPercent(course),
          cover_url: course.cover_images && course.cover_images[0] ? course.cover_images[0] : ''
        },
        isFull: course.available_slots <= 0,
        loading: false
      });

      wx.setNavigationBarTitle({ title: course.name || '课程详情' });
    } catch (err) {
      util.showError('加载失败');
      this.setData({ loading: false });
    } finally {
      util.hideLoading();
    }
  },

  // 点击"立即预约"
  async onBookTap() {
    // 检查登录
    const app = getApp();
    if (!app.globalData.token) {
      const confirm = await util.showConfirm('请先登录后再预约');
      if (confirm) {
        this.doLogin();
      }
      return;
    }

    if (this.data.isFull) {
      util.showError('名额已满');
      return;
    }

    // 跳转到预约确认页
    wx.navigateTo({
      url: `/pages/booking/confirm/confirm?courseId=${this.courseId}`
    });
  },

  // 微信登录
  async doLogin() {
    try {
      const loginRes = await wx.login();
      if (loginRes.code) {
        const result = await api.wechatLogin(loginRes.code);
        const app = getApp();
        app.setLoginInfo(result.token, result.user);
        util.showSuccess('登录成功');
      }
    } catch (err) {
      util.showError('登录失败');
    }
  },

  // 分享
  onShareAppMessage() {
    const course = this.data.course;
    return {
      title: course ? course.name : '课程预约',
      path: `/pages/course/detail/detail?id=${this.courseId}`
    };
  }
});
