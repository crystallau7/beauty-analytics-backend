const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123'; // 默认密码，请在生产环境修改
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'analytics.db');

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // 静态文件目录

// 初始化数据库
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('数据库连接错误:', err.message);
  } else {
    console.log('已连接到 SQLite 数据库');
    initDatabase();
  }
});

// 初始化数据库表
function initDatabase() {
  db.serialize(() => {
    // 访问记录表
    db.run(`
      CREATE TABLE IF NOT EXISTS visits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ip_hash TEXT NOT NULL,
        country TEXT,
        page TEXT,
        user_agent TEXT,
        referrer TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 每日聚合统计表
    db.run(`
      CREATE TABLE IF NOT EXISTS daily_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT UNIQUE NOT NULL,
        visit_count INTEGER DEFAULT 0,
        unique_visitors INTEGER DEFAULT 0,
        country_data TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 创建索引
    db.run(`CREATE INDEX IF NOT EXISTS idx_visits_timestamp ON visits(timestamp)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_visits_date ON visits(date(timestamp))`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_daily_stats_date ON daily_stats(date)`);

    console.log('数据库表已初始化');
  });
}

// 获取 IP 地址（考虑代理）
function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0] || 
         req.headers['x-real-ip'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         'unknown';
}

// 哈希 IP 地址（保护隐私）
function hashIP(ip) {
  if (ip === 'unknown') return 'unknown';
  const salt = process.env.IP_SALT || 'default_salt';
  return crypto.createHash('sha256').update(ip + salt).digest('hex').substring(0, 16);
}

// 获取国家信息（简化版，实际可以使用 geoip-lite 库）
async function getCountry(ip) {
  if (ip === 'unknown' || ip === '127.0.0.1' || ip.startsWith('::1')) {
    return 'Local';
  }
  
  // 注意：这里使用简化的逻辑
  // 生产环境建议使用 geoip-lite 或 ipapi.co 等服务
  try {
    // 可以使用免费的 IP 地理位置 API
    const response = await fetch(`https://ipapi.co/${ip}/country/`);
    if (response.ok) {
      const country = await response.text();
      return country.trim() || 'Unknown';
    }
  } catch (error) {
    console.error('获取国家信息失败:', error);
  }
  
  return 'Unknown';
}

// 跟踪访问 API
app.post('/api/track', async (req, res) => {
  try {
    const ip = getClientIP(req);
    const ipHash = hashIP(ip);
    const country = await getCountry(ip);
    const page = req.body.page || req.headers.referer || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';
    const referrer = req.headers.referer || 'direct';

    // 插入访问记录
    db.run(
      `INSERT INTO visits (ip_hash, country, page, user_agent, referrer) VALUES (?, ?, ?, ?, ?)`,
      [ipHash, country, page, userAgent, referrer],
      function(err) {
        if (err) {
          console.error('插入访问记录失败:', err);
          return res.status(500).json({ error: '记录失败' });
        }
        
        // 异步更新每日统计（不阻塞响应）
        updateDailyStats();
        
        res.json({ success: true, message: '访问已记录' });
      }
    );
  } catch (error) {
    console.error('跟踪错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新每日统计
function updateDailyStats() {
  const today = new Date().toISOString().split('T')[0];
  
  db.get(
    `SELECT COUNT(*) as total, COUNT(DISTINCT ip_hash) as unique_count 
     FROM visits 
     WHERE date(timestamp) = ?`,
    [today],
    (err, row) => {
      if (err) {
        console.error('查询统计失败:', err);
        return;
      }

      // 获取今日国家分布
      db.all(
        `SELECT country, COUNT(*) as count 
         FROM visits 
         WHERE date(timestamp) = ? 
         GROUP BY country`,
        [today],
        (err, countryData) => {
          if (err) {
            console.error('查询国家数据失败:', err);
            return;
          }

          const countryJson = JSON.stringify(countryData);

          // 插入或更新每日统计
          db.run(
            `INSERT INTO daily_stats (date, visit_count, unique_visitors, country_data, updated_at)
             VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
             ON CONFLICT(date) DO UPDATE SET
               visit_count = ?,
               unique_visitors = ?,
               country_data = ?,
               updated_at = CURRENT_TIMESTAMP`,
            [today, row.total, row.unique_count, countryJson, row.total, row.unique_count, countryJson],
            (err) => {
              if (err) {
                console.error('更新每日统计失败:', err);
              }
            }
          );
        }
      );
    }
  );
}

// 验证管理员密码
function verifyAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: '需要认证' });
  }

  const token = authHeader.substring(7);
  if (token !== ADMIN_PASS) {
    return res.status(403).json({ error: '密码错误' });
  }

  next();
}

// 获取统计数据 API
app.get('/api/stats', verifyAdmin, (req, res) => {
  const startDate = req.query.start || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const endDate = req.query.end || new Date().toISOString().split('T')[0];

  // 获取每日访问量
  db.all(
    `SELECT date, visit_count, unique_visitors, country_data
     FROM daily_stats
     WHERE date BETWEEN ? AND ?
     ORDER BY date ASC`,
    [startDate, endDate],
    (err, dailyData) => {
      if (err) {
        return res.status(500).json({ error: '查询失败' });
      }

      // 计算国家分布
      const countryMap = {};
      dailyData.forEach(day => {
        try {
          const countries = JSON.parse(day.country_data || '[]');
          countries.forEach(item => {
            countryMap[item.country] = (countryMap[item.country] || 0) + item.count;
          });
        } catch (e) {
          console.error('解析国家数据失败:', e);
        }
      });

      const countryDistribution = Object.entries(countryMap)
        .map(([country, count]) => ({ country, count }))
        .sort((a, b) => b.count - a.count);

      res.json({
        dailyStats: dailyData,
        countryDistribution,
        summary: {
          totalVisits: dailyData.reduce((sum, day) => sum + day.visit_count, 0),
          totalUniqueVisitors: Math.max(...dailyData.map(d => d.unique_visitors), 0),
          totalCountries: countryDistribution.length
        }
      });
    }
  );
})

// Admin 页面路由
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`Admin 密码: ${ADMIN_PASS}`);
  console.log(`数据库路径: ${DB_PATH}`);
});

// 优雅关闭
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('数据库连接已关闭');
    process.exit(0);
  });
});

