// pages/booking/my/my.js - 我的预约
const api = require('../../../services/api');
const util = require('../../../utils/util');

Page({
  data: {
    tabs: [
      { key: 0, name: '全部' },
      { key: 2, name: '待上课' },
      { key: 3, name: '已完成' },
      { key: 4, name: '已取消' }
    ],
    currentTab: 0,
    bookingList: [],
    page: 1,
    hasMore: true,
    loading: false
  },

  onShow() {
    this.setData({ page: 1, hasMore: true, bookingList: [] });
    this.loadBookings();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, hasMore: true, bookingList: [] });
    this.loadBookings().then(() => wx.stopPullDownRefresh());
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadBookings();
    }
  },

  // 加载预约列表
  async loadBookings() {
    if (this.data.loading) return;
    this.setData({ loading: true });

    try {
      const params = {
        page: this.data.page,
        page_size: 10
      };

      if (this.data.currentTab > 0) {
        params.status = this.data.currentTab;
      }

      const result = await api.getBookingList(params);

      const newList = result.list.map(item => ({
        ...item,
        status_text: util.getBookingStatusText(item.status),
        status_class: util.getBookingStatusClass(item.status),
        pay_amount_formatted: util.formatPrice(item.pay_amount),
        start_time_formatted: item.course ? util.formatDate(item.course.start_time, 'MM-DD HH:mm') : '',
        cover_url: item.course && item.course.cover_images && item.course.cover_images[0]
          ? item.course.cover_images[0] : ''
      }));

      this.setData({
        bookingList: this.data.page === 1 ? newList : [...this.data.bookingList, ...newList],
        hasMore: this.data.page < result.total_pages,
        page: this.data.page + 1,
        loading: false
      });
    } catch (err) {
      console.error('加载预约列表失败:', err);
      this.setData({ loading: false });
    }
  },

  // 切换Tab
  onTabTap(e) {
    const tabKey = e.currentTarget.dataset.key;
    this.setData({
      currentTab: tabKey,
      page: 1,
      hasMore: true,
      bookingList: []
    });
    this.loadBookings();
  },

  // 取消预约
  async onCancelTap(e) {
    const bookingId = e.currentTarget.dataset.id;
    const confirm = await util.showConfirm('确定要取消此预约吗？\n取消后将自动退款至原支付方式。', '取消预约');

    if (!confirm) return;

    util.showLoading('处理中');
    try {
      await api.cancelBooking(bookingId);
      util.showSuccess('已取消');
      // 刷新列表
      this.setData({ page: 1, hasMore: true, bookingList: [] });
      this.loadBookings();
    } catch (err) {
      util.showError(err.message || '取消失败');
    } finally {
      util.hideLoading();
    }
  },

  // 查看课程详情
  onCourseTap(e) {
    const courseId = e.currentTarget.dataset.courseid;
    if (courseId) {
      wx.navigateTo({ url: `/pages/course/detail/detail?id=${courseId}` });
    }
  }
});
