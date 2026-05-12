-- 活动课程预约小程序 - 数据库初始化脚本（MVP版本）
-- 创建时间：2025-07
-- 字符集：utf8mb4
-- 存储引擎：InnoDB

-- 删除数据库（如果存在）
DROP DATABASE IF EXISTS `activity_course_booking`;
CREATE DATABASE `activity_course_booking` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `activity_course_booking`;

-- ============================================================
-- 1. 用户表（users）
-- ============================================================
CREATE TABLE `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `openid` VARCHAR(64) NOT NULL COMMENT '微信openid',
    `unionid` VARCHAR(64) DEFAULT NULL COMMENT '微信unionid',
    `nickname` VARCHAR(64) DEFAULT NULL COMMENT '用户昵称',
    `avatar_url` VARCHAR(512) DEFAULT NULL COMMENT '头像URL',
    `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    `gender` TINYINT DEFAULT 0 COMMENT '性别：0未知 1男 2女',
    `status` TINYINT DEFAULT 1 COMMENT '状态：1正常 0禁用',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_openid` (`openid`),
    KEY `idx_phone` (`phone`),
    KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ============================================================
-- 2. 课程分类表（categories）
-- ============================================================
CREATE TABLE `categories` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name` VARCHAR(64) NOT NULL COMMENT '分类名称',
    `icon` VARCHAR(256) DEFAULT NULL COMMENT '分类图标URL',
    `sort_order` INT DEFAULT 0 COMMENT '排序权重（越大越靠前）',
    `status` TINYINT DEFAULT 1 COMMENT '状态：1启用 0禁用',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_status_sort` (`status`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程分类表';

-- ============================================================
-- 3. 教练表（coaches）
-- ============================================================
CREATE TABLE `coaches` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name` VARCHAR(64) NOT NULL COMMENT '教练姓名',
    `avatar` VARCHAR(512) DEFAULT NULL COMMENT '头像URL',
    `bio` TEXT DEFAULT NULL COMMENT '个人简介',
    `specialties` VARCHAR(256) DEFAULT NULL COMMENT '擅长领域（逗号分隔）',
    `rating` DECIMAL(2,1) DEFAULT 0.0 COMMENT '评分（1-5）',
    `status` TINYINT DEFAULT 1 COMMENT '状态：1启用 0禁用',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_status_rating` (`status`, `rating`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教练表';

-- ============================================================
-- 4. 课程表（courses）- 核心表
-- ============================================================
CREATE TABLE `courses` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name` VARCHAR(128) NOT NULL COMMENT '课程名称',
    `category_id` BIGINT UNSIGNED NOT NULL COMMENT '分类ID',
    `coach_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '教练ID',
    `cover_images` JSON DEFAULT NULL COMMENT '封面图URL数组（最多5张）',
    `description` TEXT DEFAULT NULL COMMENT '课程描述（富文本）',
    `price` DECIMAL(10,2) NOT NULL COMMENT '课程价格',
    `total_slots` INT NOT NULL COMMENT '总名额',
    `available_slots` INT NOT NULL COMMENT '剩余名额',
    `start_time` DATETIME NOT NULL COMMENT '上课开始时间',
    `end_time` DATETIME NOT NULL COMMENT '上课结束时间',
    `location` VARCHAR(256) DEFAULT NULL COMMENT '上课地点名称',
    `address` VARCHAR(256) DEFAULT NULL COMMENT '详细地址',
    `latitude` DECIMAL(10,7) DEFAULT NULL COMMENT '纬度',
    `longitude` DECIMAL(10,7) DEFAULT NULL COMMENT '经度',
    `cancel_deadline_hours` INT DEFAULT 2 COMMENT '免费取消截止时间（课程开始前N小时）',
    `status` TINYINT DEFAULT 1 COMMENT '状态：1上架 0下架',
    `sort_order` INT DEFAULT 0 COMMENT '排序权重',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_category_status` (`category_id`, `status`),
    KEY `idx_coach` (`coach_id`),
    KEY `idx_start_time` (`start_time`),
    KEY `idx_status_sort` (`status`, `sort_order`),
    KEY `idx_available_slots` (`available_slots`),  -- 用于查询有余位的课程
    CONSTRAINT `fk_courses_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_courses_coach` FOREIGN KEY (`coach_id`) REFERENCES `coaches` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程表';

-- ============================================================
-- 5. 预约表（bookings）- 核心表
-- ============================================================
CREATE TABLE `bookings` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `booking_no` VARCHAR(32) NOT NULL COMMENT '预约单号（如：BK2025070100001）',
    `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
    `course_id` BIGINT UNSIGNED NOT NULL COMMENT '课程ID',
    `contact_name` VARCHAR(64) NOT NULL COMMENT '联系人姓名',
    `contact_phone` VARCHAR(20) NOT NULL COMMENT '联系人电话',
    `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
    `pay_amount` DECIMAL(10,2) NOT NULL COMMENT '实付金额',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1待支付 2待上课 3已完成 4已取消 5已过期',
    `pay_time` DATETIME DEFAULT NULL COMMENT '支付时间',
    `pay_transaction_id` VARCHAR(64) DEFAULT NULL COMMENT '微信支付交易号',
    `cancel_time` DATETIME DEFAULT NULL COMMENT '取消时间',
    `cancel_reason` VARCHAR(256) DEFAULT NULL COMMENT '取消原因',
    `refund_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '退款金额',
    `refund_status` TINYINT DEFAULT 0 COMMENT '退款状态：0未退款 1退款中 2已退款 3退款失败',
    `refund_transaction_id` VARCHAR(64) DEFAULT NULL COMMENT '退款交易号',
    `checkin_time` DATETIME DEFAULT NULL COMMENT '签到时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_booking_no` (`booking_no`),
    KEY `idx_user_status` (`user_id`, `status`),
    KEY `idx_course` (`course_id`),
    KEY `idx_status` (`status`),
    KEY `idx_created_at` (`created_at`),
    KEY `idx_pay_transaction_id` (`pay_transaction_id`),
    CONSTRAINT `fk_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_bookings_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约表';

-- ============================================================
-- 6. 管理员表（admins）
-- ============================================================
CREATE TABLE `admins` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `username` VARCHAR(64) NOT NULL COMMENT '用户名',
    `password_hash` VARCHAR(256) NOT NULL COMMENT '密码哈希',
    `name` VARCHAR(64) DEFAULT NULL COMMENT '姓名',
    `role` TINYINT DEFAULT 2 COMMENT '角色：1超级管理员 2运营 3只读',
    `status` TINYINT DEFAULT 1 COMMENT '状态：1正常 0禁用',
    `last_login_at` DATETIME DEFAULT NULL COMMENT '最后登录时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员表';

-- ============================================================
-- 7. 消息表（messages）- MVP简化版
-- ============================================================
CREATE TABLE `messages` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
    `type` TINYINT NOT NULL COMMENT '类型：1预约成功 2课程提醒 3取消通知',
    `title` VARCHAR(128) NOT NULL COMMENT '消息标题',
    `content` TEXT NOT NULL COMMENT '消息内容',
    `is_read` TINYINT DEFAULT 0 COMMENT '是否已读：0未读 1已读',
    `related_id` BIGINT DEFAULT NULL COMMENT '关联业务ID（如booking_id）',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_read` (`user_id`, `is_read`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_messages_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';

-- ============================================================
-- 初始化数据
-- ============================================================

-- 插入默认管理员（用户名：admin，密码：admin123）
-- 密码哈希使用 bcrypt 生成，这里先用占位符，实际部署时需要用工具生成
INSERT INTO `admins` (`username`, `password_hash`, `name`, `role`) VALUES
('admin', '$2b$10$YourHashedPasswordHere', '超级管理员', 1);

-- 插入示例课程分类
INSERT INTO `categories` (`name`, `sort_order`) VALUES
('健身', 100),
('瑜伽', 90),
('亲子', 80),
('艺术', 70),
('养生', 60),
('舞蹈', 50);

-- 插入示例教练
INSERT INTO `coaches` (`name`, `bio`, `specialties`, `rating`) VALUES
('李教练', '10年瑜伽教学经验，擅长哈他瑜伽和流瑜伽', '瑜伽,哈他,流瑜伽', 4.8),
('王教练', '前国家游泳队队员，专注游泳教学15年', '游泳,自由泳,蛙泳', 4.9),
('张老师', '儿童绘画教育专家，启发式教学', '绘画,创意美术', 4.7);

-- 插入示例课程（需要根据实际时间调整）
INSERT INTO `courses` (
    `name`, `category_id`, `coach_id`, `price`, `total_slots`, `available_slots`,
    `start_time`, `end_time`, `location`, `address`, `description`, `status`
) VALUES
('瑜伽基础课', 2, 1, 99.00, 12, 8, '2025-07-20 10:00:00', '2025-07-20 11:00:00', '朝阳区XX瑜伽馆', '北京市朝阳区XX路XX号3楼', '适合零基础学员，由资深瑜伽教练授课...', 1),
('亲子绘画体验', 3, 3, 59.00, 10, 5, '2025-07-21 14:00:00', '2025-07-21 15:30:00', '海淀区XX艺术中心', '北京市海淀区XX路XX号2楼', '专为3-6岁亲子设计的绘画课程...', 1);

-- ============================================================
-- 创建索引（性能优化）
-- ============================================================

-- 课程表：按开始时间 + 状态查询（常用）
CREATE INDEX `idx_courses_time_status` ON `courses` (`start_time`, `status`);

-- 预约表：按状态 + 创建时间查询（常用）
CREATE INDEX `idx_bookings_status_created` ON `bookings` (`status`, `created_at`);

-- ============================================================
-- 创建存储过程（可选，用于复杂查询）
-- ============================================================

-- 查询课程剩余名额（带锁，防止超卖）
-- 在预约时使用：CALL CheckAndDecreaseSlots(course_id, @success);
DELIMITER //
CREATE PROCEDURE `CheckAndDecreaseSlots`(
    IN p_course_id BIGINT,
    OUT p_success TINYINT
)
BEGIN
    DECLARE v_available INT;
    
    START TRANSACTION;
    
    -- 查询并锁定该行
    SELECT `available_slots` INTO v_available
    FROM `courses`
    WHERE `id` = p_course_id AND `status` = 1
    FOR UPDATE;
    
    IF v_available > 0 THEN
        -- 扣减名额
        UPDATE `courses`
        SET `available_slots` = `available_slots` - 1
        WHERE `id` = p_course_id;
        
        SET p_success = 1;
    ELSE
        SET p_success = 0;
    END IF;
    
    COMMIT;
END //
DELIMITER ;

-- ============================================================
-- 完成提示
-- ============================================================
SELECT '数据库初始化完成！' AS `status`;
SELECT '默认管理员账号：admin / admin123' AS `admin_account`;
SELECT '⚠️ 部署前请修改默认密码！' AS `warning`;
