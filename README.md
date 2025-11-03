# 美妆平台访问统计系统

这是一个轻量级的访问统计后端系统，用于收集和分析网站访问数据。

## 功能特性

- ✅ 自动记录访问 IP、国家、访问页面、时间戳、User-Agent
- ✅ 每日自动聚合统计数据
- ✅ 管理员后台页面（`/admin`）查看统计数据
- ✅ 每日访问量折线图
- ✅ 访客国家分布饼图
- ✅ 支持按日期范围筛选
- ✅ IP 地址加密存储（保护隐私）
- ✅ 密码保护的管理后台

## 技术栈

- **后端**: Node.js + Express
- **数据库**: SQLite（默认）或 PostgreSQL
- **前端统计页**: HTML + Chart.js
- **部署平台**: Vercel / Render

---

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

创建 `.env` 文件（可选，也可直接设置系统环境变量）：

```env
PORT=3000
ADMIN_PASS=your-strong-password-here
DB_PATH=./analytics.db
IP_SALT=your-random-salt-string
```

### 3. 启动服务器

```bash
npm start
```

开发模式（自动重启）：

```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动。

---

## 前端集成

### 方法一：直接引入脚本

在你的网站页面（如 `index.html`）底部添加：

```html
<!-- 访问统计脚本 -->
<script src="https://your-backend-domain.com/tracking.js"></script>
```

**注意**：需要先修改 `public/tracking.js` 中的 `API_URL` 为实际的后端地址。

### 方法二：自定义脚本

也可以直接在页面中添加：

```html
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

---

## API 接口

### POST `/api/track`

记录访问数据。

**请求体：**
```json
{
  "page": "/index.html"
}
```

**响应：**
```json
{
  "success": true,
  "message": "访问已记录"
}
```

### GET `/api/stats`

获取统计数据（需要认证）。

**Headers：**
```
Authorization: Bearer <ADMIN_PASS>
```

**查询参数：**
- `start` - 开始日期（格式：YYYY-MM-DD）
- `end` - 结束日期（格式：YYYY-MM-DD）

**响应：**
```json
{
  "dailyStats": [
    {
      "date": "2024-01-15",
      "visit_count": 150,
      "unique_visitors": 120,
      "country_data": "[{\"country\":\"CN\",\"count\":100},...]"
    }
  ],
  "countryDistribution": [
    {"country": "CN", "count": 500},
    {"country": "US", "count": 300}
  ],
  "summary": {
    "totalVisits": 1000,
    "totalUniqueVisitors": 800,
    "totalCountries": 25
  }
}
```

### GET `/admin`

管理员后台页面（HTML 页面）。

### GET `/health`

健康检查接口。

---

## 部署说明

### 部署到 Vercel

#### 方法一：通过 Vercel CLI

1. 安装 Vercel CLI：
```bash
npm i -g vercel
```

2. 登录 Vercel：
```bash
vercel login
```

3. 部署：
```bash
vercel
```

4. 设置环境变量：
   - 在 Vercel 控制台 → 项目设置 → Environment Variables 中添加：
     - `ADMIN_PASS` - 管理员密码
     - `IP_SALT` - IP 加密盐值（可选）

#### 方法二：通过 GitHub 集成

1. 将代码推送到 GitHub 仓库
2. 在 Vercel 控制台导入项目
3. 配置环境变量（同上）
4. 自动部署完成

**注意**：SQLite 数据库在 Vercel 的无服务器环境中可能无法持久化。建议：
- 使用 Vercel Blob Storage 存储数据库文件
- 或使用 PostgreSQL（通过环境变量 `DATABASE_URL`）

---

### 部署到 Render

#### 通过 Render Dashboard

1. 登录 [Render](https://render.com)
2. 点击 "New +" → "Web Service"
3. 连接 GitHub 仓库或直接部署
4. 配置：
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Environment**: `Node`
5. 添加环境变量：
   - `ADMIN_PASS` - 管理员密码
   - `PORT` - 端口（Render 自动设置，通常不需要）
   - `IP_SALT` - IP 加密盐值（可选）

#### 通过 render.yaml（推荐）

1. 确保 `render.yaml` 文件在项目根目录
2. 在 Render Dashboard 创建 "New Blueprint"
3. 连接 GitHub 仓库
4. Render 会自动读取 `render.yaml` 配置

**数据库持久化**：
- Render 的免费计划提供 512MB 持久化磁盘
- SQLite 数据库会保存在 `/opt/render/project/src/analytics.db`
- 建议设置 `DB_PATH=/opt/render/project/src/analytics.db`

---

### 部署到其他平台

#### Railway

1. 连接 GitHub 仓库
2. 设置环境变量：
   - `ADMIN_PASS`
   - `PORT`（Railway 自动设置）
3. 部署完成

#### Heroku

1. 创建 `Procfile`：
```
web: node server.js
```

2. 部署：
```bash
heroku create
heroku config:set ADMIN_PASS=your-password
git push heroku main
```

---

## 安全配置

### 1. 修改默认管理员密码

**重要**：首次部署后必须修改 `ADMIN_PASS` 环境变量！

```bash
# Vercel
vercel env add ADMIN_PASS

# Render
# 在 Dashboard → Environment Variables 中设置
```

### 2. 设置 IP 加密盐值

为 IP 哈希添加随机盐值，增强安全性：

```bash
# 生成随机字符串
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 设置为环境变量
export IP_SALT=your-generated-salt
```

### 3. 启用 HTTPS

确保部署平台已启用 HTTPS（Vercel、Render 默认启用）。

---

## 数据库维护

### 备份数据库

```bash
# SQLite
cp analytics.db analytics.db.backup

# PostgreSQL
pg_dump $DATABASE_URL > backup.sql
```

### 清理历史数据

建议定期清理超过 90 天的原始访问记录，保留聚合数据：

```sql
-- 删除 90 天前的访问记录
DELETE FROM visits WHERE timestamp < datetime('now', '-90 days');

-- 清理后可以压缩数据库（SQLite）
VACUUM;
```

---

## 常见问题

### Q: 国家信息显示为 "Unknown"？

A: 当前使用 `ipapi.co` 免费 API 获取国家信息。如果遇到限制，可以：
1. 使用其他 IP 地理位置服务（如 `ip-api.com`、`ipinfo.io`）
2. 安装 `geoip-lite` 本地数据库（无需 API 调用）

修改 `server.js` 中的 `getCountry` 函数即可。

### Q: Vercel 部署后数据库丢失？

A: Vercel 是无服务器环境，每次请求可能在不同的容器中执行。解决方案：
1. 使用 Vercel Blob Storage 存储数据库
2. 迁移到 PostgreSQL（通过 Supabase、Neon 等）

### Q: 如何查看原始访问记录？

A: 出于隐私保护，系统不提供查看原始 IP 的功能。如需调试，可以：
1. 直接查询 SQLite 数据库（本地开发环境）
2. 在 `server.js` 中添加日志输出（仅开发环境）

---

## 许可证

MIT License

---

## 联系方式

如有问题或建议，请提交 Issue 或 Pull Request。


