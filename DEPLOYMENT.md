# 部署说明文档

## 📋 目录

1. [环境变量配置](#环境变量配置)
2. [Vercel 部署](#vercel-部署)
3. [Render 部署](#render-部署)
4. [前端集成步骤](#前端集成步骤)
5. [数据库配置](#数据库配置)
6. [安全设置](#安全设置)

---

## 环境变量配置

### 必需的环境变量

| 变量名 | 说明 | 默认值 | 示例 |
|--------|------|--------|------|
| `ADMIN_PASS` | 管理员后台密码 | `admin123` | `MySecurePass123!` |
| `PORT` | 服务器端口 | `3000` | `10000` (Render) |

### 可选的环境变量

| 变量名 | 说明 | 默认值 | 示例 |
|--------|------|--------|------|
| `DB_PATH` | SQLite 数据库路径 | `./analytics.db` | `/opt/render/project/src/analytics.db` |
| `IP_SALT` | IP 加密盐值 | `default_salt` | 随机生成的长字符串 |
| `DATABASE_URL` | PostgreSQL 连接字符串 | - | `postgresql://user:pass@host:5432/db` |

---

## Vercel 部署

### 步骤 1: 准备代码

确保项目包含以下文件：
- `server.js`
- `package.json`
- `vercel.json`
- `public/` 目录（包含 `admin.html` 和 `tracking.js`）

### 步骤 2: 安装 Vercel CLI（可选）

```bash
npm install -g vercel
vercel login
```

### 步骤 3: 部署

**方式 A：通过 CLI**
```bash
cd your-project-directory
vercel
```

**方式 B：通过 GitHub 集成**
1. 将代码推送到 GitHub
2. 访问 [vercel.com](https://vercel.com)
3. 点击 "New Project"
4. 导入 GitHub 仓库
5. Vercel 会自动检测配置

### 步骤 4: 配置环境变量

在 Vercel Dashboard：
1. 进入项目 → Settings → Environment Variables
2. 添加以下变量：
   - `ADMIN_PASS` = `你的强密码`
   - `IP_SALT` = `随机生成的盐值`（可选）

### 步骤 5: 更新前端埋点脚本

修改 `public/tracking.js` 中的 `API_URL`：

```javascript
const API_URL = 'https://your-project.vercel.app/api/track';
```

或在网站页面中动态设置：

```html
<script>
  window.TRACKING_API_URL = 'https://your-project.vercel.app/api/track';
</script>
<script src="https://your-project.vercel.app/tracking.js"></script>
```

### ⚠️ Vercel 注意事项

**SQLite 数据库限制**：
- Vercel 是无服务器环境，SQLite 数据库无法持久化
- **解决方案**：
  1. 使用 PostgreSQL（推荐）：通过 Supabase、Neon 等提供 `DATABASE_URL`
  2. 使用 Vercel Blob Storage 存储数据库文件
  3. 仅使用聚合统计（`daily_stats` 表），定期从外部存储读取

---

## Render 部署

### 步骤 1: 准备代码

确保项目包含：
- `server.js`
- `package.json`
- `render.yaml`（可选，用于自动配置）

### 步骤 2: 创建 Web Service

1. 登录 [Render Dashboard](https://dashboard.render.com)
2. 点击 "New +" → "Web Service"
3. 连接 GitHub 仓库或直接部署

### 步骤 3: 配置服务

**基本配置**：
- **Name**: `beauty-analytics-backend`
- **Environment**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `node server.js`
- **Plan**: `Free`（或根据需要选择）

### 步骤 4: 环境变量

在 "Environment Variables" 中添加：

```bash
ADMIN_PASS=your-strong-password-here
DB_PATH=/opt/render/project/src/analytics.db
IP_SALT=your-random-salt-string
```

**生成随机盐值**：
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 步骤 5: 部署

点击 "Create Web Service"，Render 会自动构建和部署。

### 步骤 6: 获取服务地址

部署完成后，Render 会提供一个 URL，例如：
```
https://beauty-analytics-backend.onrender.com
```

### 步骤 7: 更新前端埋点

修改网站中的埋点脚本：

```html
<script src="https://beauty-analytics-backend.onrender.com/tracking.js"></script>
```

或更新 `public/tracking.js` 中的 `API_URL`。

### ✅ Render 优势

- 提供 512MB 持久化磁盘，SQLite 数据库可以正常使用
- 免费计划支持自动部署
- 数据库文件会持久保存

---

## 前端集成步骤

### 方法一：直接引入脚本（推荐）

在你的网站（GitHub Pages）的每个页面底部添加：

```html
<!-- 访问统计 -->
<script>
  (function() {
    const API_URL = 'https://your-backend-domain.com/api/track';
    const page = window.location.pathname + window.location.search;
    
    if (navigator.sendBeacon) {
      navigator.sendBeacon(API_URL, JSON.stringify({ page: page }));
    } else {
      fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: page }),
        keepalive: true
      }).catch(() => {});
    }
  })();
</script>
```

### 方法二：使用外部脚本文件

1. 将 `public/tracking.js` 部署到后端服务器
2. 修改脚本中的 `API_URL` 为实际后端地址
3. 在网站页面引入：

```html
<script src="https://your-backend-domain.com/tracking.js"></script>
```

### 方法三：GitHub Pages 集成

由于 GitHub Pages 是静态托管，无法直接运行 Node.js，因此：

1. 将埋点脚本添加到网站的 HTML 文件中
2. 确保脚本指向已部署的后端 API
3. 提交并推送到 GitHub

**示例（index.html）**：
```html
<!DOCTYPE html>
<html>
<head>
  <title>美妆平台</title>
</head>
<body>
  <!-- 网站内容 -->
  
  <!-- 访问统计脚本 -->
  <script>
    (function() {
      const API_URL = 'https://your-backend.vercel.app/api/track';
      const page = window.location.pathname + window.location.search;
      if (navigator.sendBeacon) {
        navigator.sendBeacon(API_URL, JSON.stringify({ page }));
      } else {
        fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ page }),
          keepalive: true
        }).catch(() => {});
      }
    })();
  </script>
</body>
</html>
```

---

## 数据库配置

### SQLite（默认）

**本地开发**：
- 数据库文件：`./analytics.db`
- 自动创建，无需手动配置

**Render 部署**：
```bash
DB_PATH=/opt/render/project/src/analytics.db
```

**Vercel 部署**：
- ⚠️ SQLite 无法持久化，建议使用 PostgreSQL

### PostgreSQL（推荐用于生产环境）

#### 使用 Supabase（免费）

1. 访问 [supabase.com](https://supabase.com)
2. 创建新项目
3. 获取连接字符串（格式：`postgresql://postgres:[password]@[host]:5432/postgres`）
4. 设置为环境变量：`DATABASE_URL`

#### 使用 Neon（免费）

1. 访问 [neon.tech](https://neon.tech)
2. 创建数据库
3. 复制连接字符串
4. 设置为环境变量：`DATABASE_URL`

#### 修改 server.js 支持 PostgreSQL

需要在 `server.js` 中添加 PostgreSQL 支持：

```javascript
const { Pool } = require('pg');

// 如果有 DATABASE_URL，使用 PostgreSQL
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
}) : null;
```

---

## 安全设置

### 1. 修改默认密码

**首次部署后立即修改！**

```bash
# 生成强密码
openssl rand -base64 32

# 设置为环境变量
ADMIN_PASS=<生成的密码>
```

### 2. 设置 IP 加密盐值

```bash
# 生成随机盐值
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 设置为环境变量
IP_SALT=<生成的盐值>
```

### 3. 启用 HTTPS

- Vercel：自动启用 HTTPS
- Render：自动启用 HTTPS
- 确保所有 API 请求使用 HTTPS

### 4. 限制访问频率（可选）

可以在 `server.js` 中添加速率限制：

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 限制每个IP 100次请求
});

app.use('/api/track', limiter);
```

---

## 测试部署

### 1. 测试跟踪 API

```bash
curl -X POST https://your-backend-domain.com/api/track \
  -H "Content-Type: application/json" \
  -d '{"page": "/test"}'
```

预期响应：
```json
{"success": true, "message": "访问已记录"}
```

### 2. 测试健康检查

```bash
curl https://your-backend-domain.com/health
```

预期响应：
```json
{"status": "ok", "timestamp": "2024-01-15T10:30:00.000Z"}
```

### 3. 访问管理后台

1. 打开浏览器访问：`https://your-backend-domain.com/admin`
2. 输入设置的 `ADMIN_PASS` 密码
3. 应该能看到统计页面

---

## 故障排除

### 问题：数据库连接失败

**解决方案**：
- 检查 `DB_PATH` 路径是否正确（Render 需要使用绝对路径）
- 确保目录有写入权限

### 问题：国家信息显示为 "Unknown"

**解决方案**：
- `ipapi.co` API 可能有速率限制
- 考虑使用其他服务或安装 `geoip-lite` 本地数据库

### 问题：统计数据不更新

**解决方案**：
- 检查 `/api/track` 接口是否正常响应
- 查看服务器日志
- 确认数据库写入权限

---

## 完成检查清单

- [ ] 后端已部署到 Vercel 或 Render
- [ ] 环境变量已配置（`ADMIN_PASS` 等）
- [ ] 前端埋点脚本已添加到网站
- [ ] 测试跟踪 API 正常响应
- [ ] 可以访问 `/admin` 页面并登录
- [ ] 统计数据能正常显示
- [ ] 已修改默认密码为强密码

---

部署完成后，你的访问统计系统就可以正常工作了！🎉


