// pages/booking/confirm/confirm.js - 预约确认页
const api = require('../../../services/api');
const util = require('../../../utils/util');

Page({
  data: {
    course: null,
    contactName: '',
    contactPhone: '',
    loading: false
  },

  onLoad(options) {
    const { courseId } = options;
    if (courseId) {
      this.courseId = courseId;
      this.loadCourseDetail();
    }

    // 读取已保存的用户信息
    const app = getApp();
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        contactName: userInfo.nickname || '',
        contactPhone: userInfo.phone || ''
      });
    }
  },

  // 加载课程信息
  async loadCourseDetail() {
    util.showLoading('加载中');
    try {
      const course = await api.getCourseDetail(this.courseId);
      this.setData({
        course: {
          ...course,
          price_formatted: util.formatPrice(course.price),
          start_time_formatted: util.formatDate(course.start_time, 'MM月DD日 HH:mm'),
          end_time_formatted: util.formatDate(course.end_time, 'HH:mm')
        }
      });
    } catch (err) {
      util.showError('加载失败');
      setTimeout(() => wx.navigateBack(), 1500);
    } finally {
      util.hideLoading();
    }
  },

  // 输入联系人姓名
  onNameInput(e) {
    this.setData({ contactName: e.detail.value });
  },

  // 输入联系人电话
  onPhoneInput(e) {
    this.setData({ contactPhone: e.detail.value });
  },

  // 提交预约
  async onSubmit() {
    const { contactName, contactPhone, course } = this.data;

    // 表单验证
    if (!contactName.trim()) {
      util.showError('请输入联系人姓名');
      return;
    }
    if (!contactPhone.trim()) {
      util.showError('请输入联系电话');
      return;
    }
    if (!/^1\d{10}$/.test(contactPhone)) {
      util.showError('请输入正确的手机号');
      return;
    }

    // 二次确认
    const confirm = await util.showConfirm(
      `确认预约「${course.name}」？\n支付金额：¥${course.price_formatted}`,
      '确认预约'
    );
    if (!confirm) return;

    // 提交预约
    this.setData({ loading: true });
    try {
      const result = await api.createBooking({
        course_id: this.courseId,
        contact_name: contactName,
        contact_phone: contactPhone
      });

      util.showSuccess('预约成功');

      // 跳转到支付结果页（MVP 阶段直接跳转到我的预约）
      setTimeout(() => {
        wx.redirectTo({
          url: `/pages/booking/my/my?highlight=${result.booking_id}`
        });
      }, 1500);
    } catch (err) {
      util.showError(err.message || '预约失败');
    } finally {
      this.setData({ loading: false });
    }
  }
});
