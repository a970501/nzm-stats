(function() {
    'use strict';
    
    // 配置
    const config = {
        websiteId: 'f4036759-b32e-4ebb-b0d8-3cbb1208fab3',
        endpoint: '/api/analytics',
        autoTrack: true
    };

    // 获取访问者信息
    function getVisitorData() {
        return {
            url: window.location.href,
            referrer: document.referrer || '',
            title: document.title,
            screen: `${window.screen.width}x${window.screen.height}`,
            language: navigator.language || navigator.userLanguage,
            timestamp: Date.now(),
            websiteId: config.websiteId
        };
    }

    // 发送统计数据
    function track(eventName, eventData = {}) {
        const data = {
            ...getVisitorData(),
            event: eventName,
            ...eventData
        };

        // 使用 sendBeacon 或 fetch 发送数据
        if (navigator.sendBeacon) {
            const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
            navigator.sendBeacon(config.endpoint, blob);
        } else {
            fetch(config.endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
                keepalive: true
            }).catch(() => {});
        }
    }

    // 自动追踪页面浏览
    if (config.autoTrack) {
        // 页面加载
        if (document.readyState === 'complete') {
            track('pageview');
        } else {
            window.addEventListener('load', () => track('pageview'));
        }

        // 页面卸载
        window.addEventListener('beforeunload', () => {
            track('pageunload', {
                duration: Date.now() - performance.timing.navigationStart
            });
        });

        // 监听 hash 变化（单页应用）
        let lastPath = window.location.pathname + window.location.search;
        window.addEventListener('hashchange', () => {
            const currentPath = window.location.pathname + window.location.search;
            if (currentPath !== lastPath) {
                lastPath = currentPath;
                track('pageview');
            }
        });
    }

    // 暴露全局 API
    window.umami = {
        track: function(eventName, eventData) {
            track(eventName, eventData);
        },
        trackEvent: function(eventName, eventData) {
            track(eventName, eventData);
        }
    };

    // 自动追踪点击事件（带 data-umami-event 属性的元素）
    document.addEventListener('click', function(e) {
        const target = e.target.closest('[data-umami-event]');
        if (target) {
            const eventName = target.getAttribute('data-umami-event');
            const eventData = {};
            
            // 收集所有 data-umami-event-* 属性
            Array.from(target.attributes).forEach(attr => {
                if (attr.name.startsWith('data-umami-event-')) {
                    const key = attr.name.replace('data-umami-event-', '');
                    eventData[key] = attr.value;
                }
            });
            
            track(eventName, eventData);
        }
    }, true);

    console.log('[Analytics] Script loaded');
})();

