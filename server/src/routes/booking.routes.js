const express = require('express');
const bookingController = require('../controllers/booking.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * 创建预约（需要认证）
 * POST /api/bookings
 * Body: { course_id, contact_name, contact_phone }
 */
router.post('/', authMiddleware, bookingController.createBooking);

/**
 * 获取预约列表（需要认证）
 * GET /api/bookings
 * Query: { status?, page?, page_size? }
 */
router.get('/', authMiddleware, bookingController.getBookingList);

/**
 * 取消预约（需要认证）
 * POST /api/bookings/:id/cancel
 */
router.post('/:id/cancel', authMiddleware, bookingController.cancelBooking);

module.exports = router;
