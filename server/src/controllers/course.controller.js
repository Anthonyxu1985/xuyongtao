const courseService = require('../services/course.service');

/**
 * 获取课程列表（用户端）
 * GET /api/courses
 */
const getCourseList = async (req, res, next) => {
  try {
    const {
      category_id,
      keyword,
      start_date,
      end_date,
      min_price,
      max_price,
      page,
      page_size
    } = req.query;

    const result = await courseService.getCourseList({
      category_id,
      keyword,
      start_date,
      end_date,
      min_price: min_price ? parseFloat(min_price) : undefined,
      max_price: max_price ? parseFloat(max_price) : undefined,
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
 * 获取课程详情
 * GET /api/courses/:id
 */
const getCourseDetail = async (req, res, next) => {
  try {
    const { id } = req.params;

    const course = await courseService.getCourseDetail(id);

    res.json({
      code: 0,
      message: 'success',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 创建课程（管理端）
 * POST /api/admin/courses
 */
const createCourse = async (req, res, next) => {
  try {
    const course = await courseService.createCourse(req.body);

    res.json({
      code: 0,
      message: '课程创建成功',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 更新课程（管理端）
 * PUT /api/admin/courses/:id
 */
const updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await courseService.updateCourse(id, req.body);

    res.json({
      code: 0,
      message: '课程更新成功',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 删除/下架课程（管理端）
 * DELETE /api/admin/courses/:id
 */
const deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await courseService.deleteCourse(id);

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
  getCourseList,
  getCourseDetail,
  createCourse,
  updateCourse,
  deleteCourse
};
