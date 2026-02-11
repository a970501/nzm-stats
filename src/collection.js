// Collection module for weapons, traps, and plugins

const API_URL = 'https://comm.ams.game.qq.com/ide/';
const HEADERS = {
    'Host': 'comm.ams.game.qq.com',
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36 MicroMessenger/7.0.20.1781(0x6700143B)',
    'Referer': 'https://servicewechat.com/wx4e8cbe4fb0eca54c/9/page-frame.html',
    'xweb_xhr': '1',
};

// 构建请求体
function buildBody(sServiceType, data) {
    const body = {
        sServiceType,
        sServiceDepartment: 'ide',
        sSDKVersion: '1.0',
        ...data
    };
    return new URLSearchParams(body).toString();
}

// Handle collection data
export async function handleCollection(request) {
    try {
        const cookie = request.headers.get('X-NZM-Cookie');
        console.log('[Collection] Cookie received:', cookie ? 'Yes' : 'No');

        if (!cookie) {
            console.log('[Collection] Error: Missing cookie');
            return new Response(JSON.stringify({
                success: false,
                message: 'Missing cookie'
            }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const type = request.query.type || 'all';
        console.log('[Collection] Fetching from:', API_URL, 'type:', type);

        // 使用新的 API 获取配置信息（包含图鉴数据）
        const body = buildBody('center.user.game.config', { seasonID: 1 });

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                ...HEADERS,
                'Cookie': cookie
            },
            body
        });

        console.log('[Collection] API response status:', response.status);

        // Check content type
        const contentType = response.headers.get('content-type');
        console.log('[Collection] Content-Type:', contentType);

        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('[Collection] Non-JSON response:', text.substring(0, 500));
            return new Response(JSON.stringify({
                success: false,
                message: 'API returned non-JSON response',
                details: text.substring(0, 200)
            }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const data = await response.json();
        console.log('[Collection] API response data:', JSON.stringify(data).substring(0, 200));

        // 提取实际数据
        const result = data.jData?.data?.data?.config || data;

        return new Response(JSON.stringify({
            success: true,
            data: result
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('[Collection] Error:', error.message);
        console.error('[Collection] Stack:', error.stack);
        return new Response(JSON.stringify({
            success: false,
            message: error.message,
            stack: error.stack
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

