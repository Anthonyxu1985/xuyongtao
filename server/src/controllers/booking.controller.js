const bookingService = require('../services/booking.service');

/**
 * 创建预约（用户端）
 * POST /api/bookings
 */
const createBooking = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { course_id, contact_name, contact_phone } = req.body;

    if (!course_id || !contact_name || !contact_phone) {
      return res.status(400).json({
        code: 400,
        message: '缺少必填参数'
      });
    }

    const result = await bookingService.createBooking(user_id, {
      course_id,
      contact_name,
      contact_phone
    });

    res.json({
      code: 0,
      message: '预约成功',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 获取预约列表（用户端）
 * GET /api/bookings
 */
const getBookingList = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { status, page, page_size } = req.query;

    const result = await bookingService.getBookingList(user_id, {
      status: status ? parseInt(status) : undefined,
      page,
      page_size
    });

    res.json({
      code: 0,
      message: 'success',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 取消预约（用户端）
 * POST /api/bookings/:id/cancel
 */
const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const result = await bookingService.cancelBooking(id, user_id);

    res.json({
      code: 0,
      message: result.message,
      data: null
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getBookingList,
  cancelBooking
};
