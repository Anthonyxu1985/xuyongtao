# 活动课程预约小程序 - 部署与启动指南

## 📋 项目概述

| 项目 | 技术栈 | 说明 |
|------|--------|------|
| 后端服务 | Node.js + Express + MySQL + Redis | 端口：3000 |
| 微信小程序 | 微信小程序原生 | 需微信开发者工具 |
| 管理端 | React + Ant Design + Vite | 端口：5173 |

---

## 🚀 快速启动（本地开发）

### 1. 环境要求

- Node.js >= 18.0.0
- MySQL >= 8.0
- Redis >= 6.0（可选，MVP阶段可不安装）
- 微信开发者工具（最新稳定版）

### 2. 初始化数据库

```bash
# 登录 MySQL
mysql -u root -p

# 执行初始化脚本
source database/init.sql
```

### 3. 启动后端服务

```bash
cd server

# 安装依赖
npm install

# 复制环境变量配置
cp .env.example .env

# 修改 .env 中的数据库密码和微信配置
# DB_PASSWORD=你的MySQL密码
# WECHAT_APPID=你的小程序AppID
# WECHAT_SECRET=你的小程序Secret

# 启动开发服务器
npm run dev
```

后端启动成功后，访问 http://localhost:3000/health 应返回：
```json
{"code": 0, "message": "OK", "timestamp": 1234567890}
```

### 4. 启动管理端

```bash
cd admin-web

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

管理端启动成功后，访问 http://localhost:5173 即可看到登录页面。

**默认管理员账号**：admin / admin123

### 5. 启动微信小程序

1. 打开**微信开发者工具**
2. 选择「导入项目」
3. 目录选择 `miniprogram/` 文件夹
4. 填入你的 AppID（或使用测试号）
5. 点击「确定」打开项目

**注意事项**：
- 在 `miniprogram/utils/request.js` 中修改 `baseUrl` 为你的后端地址
- 本地开发时，需在微信开发者工具中勾选「不校验合法域名」
- 小程序预览和真机调试需要真实的 AppID

---

## 🔧 生产环境部署

### 方式一：Docker 部署（推荐）

```bash
# 1. 构建后端 Docker 镜像
cd server
docker build -t course-booking-server .

# 2. 使用 Docker Compose 启动所有服务
docker-compose up -d
```

### 方式二：手动部署

#### 后端部署

```bash
# 1. 安装 PM2（Node.js 进程管理器）
npm install -g pm2

# 2. 启动后端服务
cd server
pm2 start src/app.js --name course-booking

# 3. 设置开机自启
pm2 save
pm2 startup
```

#### Nginx 配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 管理端（静态文件）
    location /admin {
        alias /var/www/course-booking/admin-web/dist;
        try_files $uri $uri/ /admin/index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 📱 微信小程序发布

### 1. 配置服务器域名

在[微信公众平台](https://mp.weixin.qq.com/) → 开发管理 → 开发设置 → 服务器域名：

- **request 合法域名**：`https://your-domain.com`
- **uploadFile 合法域名**：`https://your-domain.com`（如有图片上传）
- **downloadFile 合法域名**：`https://your-domain.com`

### 2. 上传代码

1. 在微信开发者工具中点击「上传」
2. 填写版本号（如 1.0.0）和备注
3. 上传成功后，在微信公众平台提交审核

### 3. 提交审核

1. 登录微信公众平台
2. 版本管理 → 开发版本 → 提交审核
3. 填写审核信息（功能页面截图等）
4. 等待审核（通常 1-3 个工作日）

### 4. 发布上线

审核通过后，点击「发布」即可正式上线。

---

## 📊 MVP 功能清单

| 功能 | 状态 |
|------|------|
| ✅ 微信授权登录 | 已完成 |
| ✅ 课程列表（搜索/筛选） | 已完成 |
| ✅ 课程详情 | 已完成 |
| ✅ 在线预约 | 已完成 |
| ✅ 预约记录查询 | 已完成 |
| ✅ 取消预约 | 已完成 |
| ✅ 管理员登录 | 已完成 |
| ✅ 课程管理（增删改查） | 已完成 |
| ⏳ 微信支付（需商户号） | 待配置 |
| ⏳ 微信订阅消息（需申请模板） | 待配置 |

---

## ⚠️ 常见问题

### Q: 后端启动报数据库连接失败？
A: 检查 MySQL 是否启动，`.env` 中的数据库账号密码是否正确。

### Q: 小程序无法请求后端？
A: 1) 确认后端已启动；2) 在微信开发者工具中勾选「不校验合法域名」；3) 检查 `request.js` 中的 `baseUrl`。

### Q: 管理端登录失败？
A: 确认数据库已执行 `init.sql`，管理员账号已创建。默认密码需要先用 bcrypt 生成哈希值替换。

### Q: 如何生成管理员密码哈希？
A: 在 Node.js 中执行：
```javascript
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('admin123', 10);
console.log(hash);
```
然后将哈希值更新到数据库 `admins` 表中。
