/**
 * 访问统计埋点脚本
 * 使用方法：在网站的所有页面底部引入此脚本
 * <script src="https://your-backend-domain.com/tracking.js"></script>
 */

(function() {
  'use strict';

  // 配置后端 API 地址（需要修改为实际的后端地址）
  const API_URL = 'https://your-backend-domain.com/api/track';
  
  // 或者从环境变量读取
  // const API_URL = window.TRACKING_API_URL || 'https://your-backend-domain.com/api/track';

  // 发送跟踪请求
  function trackVisit() {
    try {
      const page = window.location.pathname + window.location.search;
      const referrer = document.referrer || 'direct';
      
      // 使用 navigator.sendBeacon 或 fetch
      if (navigator.sendBeacon) {
        // 优先使用 sendBeacon（页面关闭时也能发送）
        const data = JSON.stringify({ page: page });
        navigator.sendBeacon(API_URL, data);
      } else {
        // 降级到 fetch
        fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            page: page,
            referrer: referrer
          }),
          keepalive: true // 确保在页面关闭时也能发送
        }).catch(function(error) {
          // 静默失败，不影响用户体验
          console.error('Tracking failed:', error);
        });
      }
    } catch (error) {
      // 静默失败，不影响用户体验
      console.error('Tracking error:', error);
    }
  }

  // 页面加载完成后发送跟踪
  if (document.readyState === 'complete') {
    trackVisit();
  } else {
    window.addEventListener('load', trackVisit);
  }

  // 页面可见性变化时（用户切换标签页）也可以记录
  document.addEventListener('visibilitychange', function() {
    if (document.hidden === false) {
      // 用户返回页面时可选记录
      // trackVisit();
    }
  });

})();


