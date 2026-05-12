const { Op } = require('sequelize');
const { Booking, Course, User } = require('../models');
const dayjs = require('dayjs');

/**
 * 生成预约单号
 * 格式：BK + YYYYMMDD + 4位流水号
 */
const generateBookingNo = async () => {
  const today = dayjs().format('YYYYMMDD');
  const prefix = `BK${today}`;
  
  // 查询今天的预约数量
  const count = await Booking.count({
    where: {
      booking_no: {
        [Op.like]: `${prefix}%`
      }
    }
  });
  
  const sequence = String(count + 1).padStart(4, '0');
  return `${prefix}${sequence}`;
};

/**
 * 创建预约（用户端）
 * 核心流程：检查名额 → 扣减名额 → 创建预约记录 → 生成支付订单
 */
const createBooking = async (user_id, data) => {
  const { course_id, contact_name, contact_phone } = data;
  
  // 1. 查询课程信息
  const course = await Course.findByPk(course_id);
  
  if (!course || course.status !== 1) {
    throw new Error('课程不存在或已下架');
  }
  
  if (course.start_time <= new Date()) {
    throw new Error('课程已结束，无法预约');
  }
  
  // 2. 检查名额（使用悲观锁防止超卖）
  const t = await Course.sequelize.transaction();
  
  try {
    const courseLocked = await Course.findByPk(course_id, {
      lock: t.LOCK.UPDATE,
      transaction: t
    });
    
    if (courseLocked.available_slots <= 0) {
      await t.rollback();
      throw new Error('名额已满');
    }
    
    // 3. 扣减名额
    await courseLocked.update({
      available_slots: courseLocked.available_slots - 1
    }, { transaction: t });
    
    // 4. 生成预约单号
    const booking_no = await generateBookingNo();
    
    // 5. 创建预约记录
    const booking = await Booking.create({
      booking_no,
      user_id,
      course_id,
      contact_name,
      contact_phone,
      original_price: course.price,
      pay_amount: course.price,  // MVP 阶段不实现折扣
      status: 1,  // 待支付
      pay_time: null,
      cancel_time: null,
      checkin_time: null
    }, { transaction: t });
    
    await t.commit();
    
    // 6. 返回预约信息和支付参数（MVP 阶段模拟支付）
    return {
      booking_id: booking.id,
      booking_no: booking.booking_no,
      pay_amount: booking.pay_amount,
      course_name: course.name,
      start_time: course.start_time,
      location: course.location,
      // TODO: 调用微信支付创建预支付订单
      pay_params: null  // MVP 阶段暂不实现真实支付
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

/**
 * 获取预约列表（用户端）
 */
const getBookingList = async (user_id, params) => {
  const { status, page = 1, page_size = 10 } = params;
  
  const where = { user_id };
  
  if (status) {
    where.status = status;
  }
  
  const { count, rows } = await Booking.findAndCountAll({
    where,
    include: [
      { model: Course, as: 'course', attributes: ['id', 'name', 'start_time', 'location', 'cover_images'] }
    ],
    order: [['created_at', 'DESC']],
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
 * 取消预约（用户端）
 * 核心流程：检查取消规则 → 释放名额 → 更新预约状态 → 发起退款
 */
const cancelBooking = async (booking_id, user_id) => {
  const booking = await Booking.findOne({
    where: { id: booking_id, user_id }
  });
  
  if (!booking) {
    throw new Error('预约记录不存在');
  }
  
  if (booking.status === 4) {
    throw new Error('预约已取消');
  }
  
  if (booking.status === 3) {
    throw new Error('课程已完成，无法取消');
  }
  
  // 查询课程信息，检查取消规则
  const course = await Course.findByPk(booking.course_id);
  const cancelDeadline = dayjs(course.start_time).subtract(course.cancel_deadline_hours, 'hour');
  
  if (dayjs() > cancelDeadline) {
    throw new Error(`课程开始前${course.cancel_deadline_hours}小时内不可取消`);
  }
  
  // 开启事务
  const t = await Booking.sequelize.transaction();
  
  try {
    // 更新预约状态
    await booking.update({
      status: 4,  // 已取消
      cancel_time: new Date(),
      cancel_reason: '用户主动取消'
    }, { transaction: t });
    
    // 释放名额
    await course.increment('available_slots', { by: 1, transaction: t });
    
    await t.commit();
    
    // TODO: 发起退款（如果已支付）
    if (booking.pay_time && booking.status === 2) {
      // 调用微信支付退款接口
      console.log('TODO: 发起退款', booking.booking_no);
    }
    
    return { message: '预约已取消' };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

module.exports = {
  createBooking,
  getBookingList,
  cancelBooking
};
