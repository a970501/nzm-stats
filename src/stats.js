// Stats module for game statistics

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

// Handle basic stats
export async function handleStats(request) {
    try {
        const cookie = request.headers.get('X-NZM-Cookie');
        console.log('[Stats] Cookie received:', cookie ? 'Yes' : 'No');

        if (!cookie) {
            console.log('[Stats] Error: Missing cookie');
            return new Response(JSON.stringify({
                success: false,
                message: 'Missing cookie'
            }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        console.log('[Stats] Fetching from:', API_URL);

        const body = buildBody('center.user.stats', { seasonID: 1 });

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                ...HEADERS,
                'Cookie': cookie
            },
            body
        });

        console.log('[Stats] API response status:', response.status);

        // Check content type
        const contentType = response.headers.get('content-type');
        console.log('[Stats] Content-Type:', contentType);

        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('[Stats] Non-JSON response:', text.substring(0, 500));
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
        console.log('[Stats] API response data:', JSON.stringify(data).substring(0, 200));

        // 提取实际数据
        const result = data.jData?.data?.data || data;

        return new Response(JSON.stringify({
            success: true,
            data: result
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('[Stats] Error:', error.message);
        console.error('[Stats] Stack:', error.stack);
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

// Handle detail stats
export async function handleDetail(request) {
    try {
        const cookie = request.headers.get('X-NZM-Cookie');
        if (!cookie) {
            return new Response(JSON.stringify({
                success: false,
                message: 'Missing cookie'
            }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const response = await fetch(`${NZM_API_BASE}/cgi-bin/gamehub/game_list`, {
            headers: {
                'Cookie': cookie,
                'User-Agent': 'Mozilla/5.0'
            }
        });

        const data = await response.json();

        return new Response(JSON.stringify({
            success: true,
            data: data
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({
            success: false,
            message: error.message
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Fetch detailed stats
export async function fetchDetailedStats(cookie) {
    try {
        const response = await fetch(`${NZM_API_BASE}/cgi-bin/gamehub/game_list`, {
            headers: {
                'Cookie': cookie,
                'User-Agent': 'Mozilla/5.0'
            }
        });

        const data = await response.json();
        return data;
    } catch (error) {
        throw error;
    }
}

// Fetch season stats
export async function fetchSeasonStats(cookie, seasonId) {
    try {
        const response = await fetch(`${NZM_API_BASE}/cgi-bin/gamehub/season_stats?season_id=${seasonId}`, {
            headers: {
                'Cookie': cookie,
                'User-Agent': 'Mozilla/5.0'
            }
        });

        const data = await response.json();
        return data;
    } catch (error) {
        throw error;
    }
}

