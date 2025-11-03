# 快速开始指南

## 🚀 5 分钟快速部署

### 第一步：克隆或下载代码

确保你的项目包含以下文件：
- `server.js`
- `package.json`
- `public/admin.html`
- `public/tracking.js`

### 第二步：安装依赖

```bash
npm install
```

### 第三步：配置环境变量

创建 `.env` 文件：

```env
ADMIN_PASS=MySecurePassword123!
IP_SALT=random-salt-string-here
```

**生成随机盐值**：
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 第四步：本地测试

```bash
npm start
```

访问：
- 管理后台：http://localhost:3000/admin
- 密码：你设置的 `ADMIN_PASS`

### 第五步：部署到 Render（推荐）

1. 登录 [Render](https://render.com)
2. 点击 "New +" → "Web Service"
3. 连接 GitHub 仓库
4. 设置环境变量：
   - `ADMIN_PASS` = 你的密码
   - `DB_PATH` = `/opt/render/project/src/analytics.db`
5. 点击 "Create Web Service"
6. 等待部署完成

### 第六步：集成到前端

在你的网站（GitHub Pages）的 `index.html` 底部添加：

```html
<script>
(function() {
  const API_URL = 'https://your-render-app.onrender.com/api/track';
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
```

**记得替换 `API_URL` 为你的实际后端地址！**

### 第七步：查看统计

1. 访问：`https://your-render-app.onrender.com/admin`
2. 输入密码登录
3. 查看访问统计数据

---

## 📁 文件结构

```
beauty-analytics-backend/
├── server.js              # 后端服务器
├── package.json           # 依赖配置
├── vercel.json           # Vercel 部署配置
├── render.yaml           # Render 部署配置
├── .env.example          # 环境变量模板
├── .gitignore            # Git 忽略文件
├── README.md             # 完整文档
├── DEPLOYMENT.md         # 部署详细说明
├── database-schema.md    # 数据库结构说明
└── public/
    ├── admin.html        # 管理后台页面
    └── tracking.js       # 前端埋点脚本
```

---

## 🔑 关键配置

### 管理员密码

**非常重要**：部署后立即修改默认密码！

在部署平台的环境变量中设置：
```
ADMIN_PASS=你的强密码
```

### 前端 API 地址

更新以下位置的 API 地址：
1. 网站 HTML 中的埋点脚本
2. 或 `public/tracking.js` 中的 `API_URL`

---

## ✅ 检查清单

部署前：
- [ ] 已安装 Node.js 18+
- [ ] 已运行 `npm install`
- [ ] 已创建 `.env` 文件（本地测试）
- [ ] 已设置 `ADMIN_PASS` 环境变量

部署后：
- [ ] 后端服务可以访问（/health 接口正常）
- [ ] 可以访问 /admin 页面
- [ ] 前端埋点脚本已添加到网站
- [ ] 测试访问网站后，统计数据有更新

---

## 🆘 遇到问题？

1. **查看日志**：在 Render/Vercel Dashboard 查看部署日志
2. **测试 API**：使用 `curl` 测试 `/api/track` 接口
3. **检查环境变量**：确保所有必需的环境变量都已设置
4. **查看文档**：参考 `DEPLOYMENT.md` 获取详细说明

---

祝部署顺利！🎉


