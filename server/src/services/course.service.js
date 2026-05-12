const { Op } = require('sequelize');
const { Course, Category, Coach } = require('../models');

/**
 * 获取课程列表（用户端）
 * 支持分页、筛选、搜索
 */
const getCourseList = async (params) => {
  const {
    category_id,
    keyword,
    start_date,
    end_date,
    min_price,
    max_price,
    page = 1,
    page_size = 10
  } = params;

  // 构建查询条件
  const where = {
    status: 1,  // 只查询上架的课程
    start_time: { [Op.gt]: new Date() }  // 只查询未开始的课程
  };

  if (category_id) {
    where.category_id = category_id;
  }

  if (keyword) {
    where.name = { [Op.like]: `%${keyword}%` };
  }

  if (start_date && end_date) {
    where.start_time = { [Op.between]: [new Date(start_date), new Date(end_date)] };
  } else if (start_date) {
    where.start_time = { [Op.gte]: new Date(start_date) };
  } else if (end_date) {
    where.start_time = { [Op.lte]: new Date(end_date) };
  }

  if (min_price !== undefined) {
    where.price = { [Op.gte]: min_price };
  }

  if (max_price !== undefined) {
    where.price = { ...where.price, [Op.lte]: max_price };
  }

  // 查询课程列表
  const { count, rows } = await Course.findAndCountAll({
    where,
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: Coach, as: 'coach', attributes: ['id', 'name', 'avatar'] }
    ],
    order: [
      ['sort_order', 'DESC'],
      ['start_time', 'ASC']
    ],
    limit: parseInt(page_size),
    offset: (parseInt(page) - 1) * parseInt(page_size)
  });

  return {
    total: count,
    page: parseInt(page),
    page_size: parseInt(page_size),
    total_pages: Math.ceil(count / page_size),
    list: rows
  };
};

/**
 * 获取课程详情
 */
const getCourseDetail = async (course_id) => {
  const course = await Course.findOne({
    where: { id: course_id, status: 1 },
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: Coach, as: 'coach' }
    ]
  });

  if (!course) {
    throw new Error('课程不存在或已下架');
  }

  return course;
};

/**
 * 创建课程（管理端）
 */
const createCourse = async (data) => {
  const course = await Course.create({
    name: data.name,
    category_id: data.category_id,
    coach_id: data.coach_id || null,
    cover_images: data.cover_images || null,
    description: data.description || null,
    price: data.price,
    total_slots: data.total_slots,
    available_slots: data.total_slots,  // 初始剩余名额 = 总名额
    start_time: new Date(data.start_time),
    end_time: new Date(data.end_time),
    location: data.location || null,
    address: data.address || null,
    latitude: data.latitude || null,
    longitude: data.longitude || null,
    cancel_deadline_hours: data.cancel_deadline_hours || 2,
    status: data.status || 1,
    sort_order: data.sort_order || 0
  });

  return course;
};

/**
 * 更新课程（管理端）
 */
const updateCourse = async (course_id, data) => {
  const course = await Course.findByPk(course_id);

  if (!course) {
    throw new Error('课程不存在');
  }

  // 不允许修改已结束的课程
  if (course.status === 0 && data.status !== undefined) {
    // 允许重新上架
  }

  await course.update({
    ...data,
    start_time: data.start_time ? new Date(data.start_time) : undefined,
    end_time: data.end_time ? new Date(data.end_time) : undefined
  });

  return course;
};

/**
 * 删除/下架课程（管理端）
 */
const deleteCourse = async (course_id) => {
  const course = await Course.findByPk(course_id);

  if (!course) {
    throw new Error('课程不存在');
  }

  // 软删除：设置为下架状态
  await course.update({ status: 0 });

  return { message: '课程已下架' };
};

module.exports = {
  getCourseList,
  getCourseDetail,
  createCourse,
  updateCourse,
  deleteCourse
};
