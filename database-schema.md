# 数据库结构说明

## 数据库类型
SQLite 3（默认）或 PostgreSQL（可选）

## 数据库文件位置
- **SQLite**: `./analytics.db` (默认) 或通过环境变量 `DB_PATH` 指定
- **PostgreSQL**: 通过环境变量 `DATABASE_URL` 连接

---

## 表结构

### 1. `visits` 表 - 访问记录表

存储每次访问的详细信息。

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | INTEGER | 主键，自增 | PRIMARY KEY AUTOINCREMENT |
| `ip_hash` | TEXT | IP 地址的 SHA256 哈希值（前16位） | NOT NULL |
| `country` | TEXT | 访客所在国家 | - |
| `page` | TEXT | 访问的页面路径 | - |
| `user_agent` | TEXT | 用户代理字符串 | - |
| `referrer` | TEXT | 来源页面 | - |
| `timestamp` | DATETIME | 访问时间戳 | DEFAULT CURRENT_TIMESTAMP |

**索引：**
- `idx_visits_timestamp` - 时间戳索引
- `idx_visits_date` - 日期索引（用于按日期查询）

---

### 2. `daily_stats` 表 - 每日聚合统计表

存储每日聚合后的统计数据，提高查询效率。

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | INTEGER | 主键，自增 | PRIMARY KEY AUTOINCREMENT |
| `date` | TEXT | 日期（格式：YYYY-MM-DD） | UNIQUE NOT NULL |
| `visit_count` | INTEGER | 当日总访问量 | DEFAULT 0 |
| `unique_visitors` | INTEGER | 当日独立访客数 | DEFAULT 0 |
| `country_data` | TEXT | 国家分布数据（JSON 字符串） | - |
| `created_at` | DATETIME | 创建时间 | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | DATETIME | 更新时间 | DEFAULT CURRENT_TIMESTAMP |

**索引：**
- `idx_daily_stats_date` - 日期索引（唯一索引）

**country_data JSON 格式示例：**
```json
[
  {"country": "CN", "count": 150},
  {"country": "US", "count": 80},
  {"country": "KR", "count": 45}
]
```

---

## 数据隐私保护

1. **IP 地址加密**：
   - 原始 IP 通过 SHA256 哈希处理，只存储哈希值（前16位）
   - 哈希时加入 SALT（通过环境变量 `IP_SALT` 设置）

2. **国家级别统计**：
   - 仅存储国家代码（如 "CN", "US"），不存储城市或具体位置
   - 满足 GDPR 等隐私法规要求

3. **数据保留**：
   - 建议定期清理超过一定时间的原始访问记录（`visits` 表）
   - 保留 `daily_stats` 聚合数据用于长期统计

---

## SQLite 数据库初始化

数据库会在首次运行 `server.js` 时自动创建。如果需要手动初始化：

```sql
-- 创建 visits 表
CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ip_hash TEXT NOT NULL,
  country TEXT,
  page TEXT,
  user_agent TEXT,
  referrer TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建 daily_stats 表
CREATE TABLE IF NOT EXISTS daily_stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT UNIQUE NOT NULL,
  visit_count INTEGER DEFAULT 0,
  unique_visitors INTEGER DEFAULT 0,
  country_data TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_visits_timestamp ON visits(timestamp);
CREATE INDEX IF NOT EXISTS idx_visits_date ON visits(date(timestamp));
CREATE INDEX IF NOT EXISTS idx_daily_stats_date ON daily_stats(date);
```

---

## PostgreSQL 迁移（可选）

如果需要使用 PostgreSQL，需要修改 `server.js` 中的数据库连接逻辑：

```javascript
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
```

并相应调整 SQL 语句（SQLite 和 PostgreSQL 的语法略有不同）。


