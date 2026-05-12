const express = require('express');
const courseController = require('../controllers/course.controller');
const { authMiddleware, adminAuthMiddleware } = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * 获取课程列表（用户端，无需认证）
 * GET /api/courses
 * Query: { category_id?, keyword?, start_date?, end_date?, min_price?, max_price?, page?, page_size? }
 */
router.get('/', courseController.getCourseList);

/**
 * 获取课程详情（用户端，无需认证）
 * GET /api/courses/:id
 */
router.get('/:id', courseController.getCourseDetail);

/**
 * 创建课程（管理端，需要认证）
 * POST /api/admin/courses
 * Body: { name, category_id, coach_id?, price, total_slots, start_time, end_time, ... }
 */
router.post('/', adminAuthMiddleware, courseController.createCourse);

/**
 * 更新课程（管理端，需要认证）
 * PUT /api/admin/courses/:id
 */
router.put('/:id', adminAuthMiddleware, courseController.updateCourse);

/**
 * 删除/下架课程（管理端，需要认证）
 * DELETE /api/admin/courses/:id
 */
router.delete('/:id', adminAuthMiddleware, courseController.deleteCourse);

module.exports = router;
