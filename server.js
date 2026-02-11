import Fastify from 'fastify';
import path from 'path';
import { fileURLToPath } from 'url';
import fastifyStatic from '@fastify/static';
import fastifyCors from '@fastify/cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fastify = Fastify({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname'
      }
    }
  }
});

const port = 3002;

// 导入项目核心模块
import * as auth from './src/auth.js';
import * as stats from './src/stats.js';
import * as collection from './src/collection.js';
import * as advancedAPI from './src/api-advanced.js';

// 辅助函数：转换请求对象以兼容现有模块
function adaptRequest(req) {
  return {
    headers: {
      get: (name) => req.headers[name.toLowerCase()]
    },
    query: req.query,
    url: req.raw.url
  };
}

// 启动HTTP服务器
const start = async () => {
  try {
    // 注册插件
    await fastify.register(fastifyCors, {
      origin: '*',
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-NZM-Cookie']
    });

    await fastify.register(fastifyStatic, {
      root: path.join(__dirname, 'public'),
      prefix: '/'
    });

    // API路由
    fastify.get('/api/auth/qr', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/auth/qr');
        const adaptedReq = adaptRequest(req);
        const response = await auth.handleAuthQR(adaptedReq);
        
        const responseBody = await response.text();
        const responseData = JSON.parse(responseBody);
        
        fastify.log.info({ 
          path: '/api/auth/qr',
          success: responseData.success
        });

        res.status(response.status).send(responseData);
      } catch (error) {
        fastify.log.error({
          path: '/api/auth/qr',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/auth/check', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/auth/check');
        const adaptedReq = adaptRequest(req);
        const response = await auth.handleAuthCheck(adaptedReq);

        const responseBody = await response.text();
        const responseData = JSON.parse(responseBody);

        fastify.log.info({
          path: '/api/auth/check',
          success: responseData.success
        });

        res.status(response.status).send(responseData);
      } catch (error) {
        fastify.log.error({
          path: '/api/auth/check',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/stats', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/stats');
        const adaptedReq = adaptRequest(req);
        const response = await stats.handleStats(adaptedReq);

        const responseBody = await response.text();
        const responseData = JSON.parse(responseBody);

        fastify.log.info({
          path: '/api/stats',
          success: responseData.success
        });

        res.status(response.status).send(responseData);
      } catch (error) {
        fastify.log.error({
          path: '/api/stats',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/detail', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/detail');
        const adaptedReq = adaptRequest(req);
        const response = await stats.handleDetail(adaptedReq);

        const responseBody = await response.text();
        const responseData = JSON.parse(responseBody);

        fastify.log.info({
          path: '/api/detail',
          success: responseData.success
        });

        res.status(response.status).send(responseData);
      } catch (error) {
        fastify.log.error({
          path: '/api/detail',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/stats/detailed', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/stats/detailed');
        const cookie = req.headers['x-nzm-cookie'];
        if (!cookie) {
          res.status(401).send({ error: 'Missing Cookie' });
          return;
        }
        
        const detailedStats = await stats.fetchDetailedStats(cookie);
        
        fastify.log.info({
          path: '/api/stats/detailed',
          success: true
        });

        res.status(200).send({ success: true, data: detailedStats });
      } catch (error) {
        fastify.log.error({
          path: '/api/stats/detailed',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/stats/season', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/stats/season');
        const cookie = req.headers['x-nzm-cookie'];
        const seasonId = req.query.season_id || 1;
        if (!cookie) {
          res.status(401).send({ error: 'Missing Cookie' });
          return;
        }
        
        const seasonStats = await stats.fetchSeasonStats(cookie, seasonId);
        
        fastify.log.info({
          path: '/api/stats/season',
          success: true
        });

        res.status(200).send({ success: true, data: seasonStats });
      } catch (error) {
        fastify.log.error({
          path: '/api/stats/season',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/collection', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/collection');
        const adaptedReq = adaptRequest(req);
        const response = await collection.handleCollection(adaptedReq);

        const responseBody = await response.text();
        const responseData = JSON.parse(responseBody);

        fastify.log.info({
          path: '/api/collection',
          success: responseData.success
        });

        res.status(response.status).send(responseData);
      } catch (error) {
        fastify.log.error({
          path: '/api/collection',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/user/profile', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/user/profile');
        const adaptedReq = adaptRequest(req);
        const response = await advancedAPI.fetchUserProfile(adaptedReq.headers.get('X-NZM-Cookie'));

        const responseBody = await response.text();
        const responseData = JSON.parse(responseBody);

        fastify.log.info({
          path: '/api/user/profile',
          success: responseData.success
        });

        res.status(response.status).send(responseData);
      } catch (error) {
        fastify.log.error({
          path: '/api/user/profile',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/user/currency', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/user/currency');
        const cookie = req.headers.get('X-NZM-Cookie');
        const currency = await advancedAPI.fetchUserCurrency(cookie);

        res.status(200).send({
          success: true,
          data: currency
        });
      } catch (error) {
        fastify.log.error({
          path: '/api/user/currency',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/user/currency-history', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/user/currency-history');
        const cookie = req.headers.get('X-NZM-Cookie');
        const history = await advancedAPI.fetchCurrencyHistory(cookie);

        res.status(200).send({
          success: true,
          data: history
        });
      } catch (error) {
        fastify.log.error({
          path: '/api/user/currency-history',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/user/achievements', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/user/achievements');
        const cookie = req.headers.get('X-NZM-Cookie');
        const achievements = await advancedAPI.fetchUserAchievements(cookie);

        res.status(200).send({
          success: true,
          data: achievements
        });
      } catch (error) {
        fastify.log.error({
          path: '/api/user/achievements',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/user/friends', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/user/friends');
        const cookie = req.headers.get('X-NZM-Cookie');
        const friends = await advancedAPI.fetchUserFriends(cookie);

        res.status(200).send({
          success: true,
          data: friends
        });
      } catch (error) {
        fastify.log.error({
          path: '/api/user/friends',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/user/activity', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/user/activity');
        const cookie = req.headers.get('X-NZM-Cookie');
        const activity = await advancedAPI.fetchUserActivity(cookie);

        res.status(200).send({
          success: true,
          data: activity
        });
      } catch (error) {
        fastify.log.error({
          path: '/api/user/activity',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    fastify.get('/api/user/gifts', async (req, res) => {
      try {
        fastify.log.info('Received request to /api/user/gifts');
        const cookie = req.headers.get('X-NZM-Cookie');
        const gifts = await advancedAPI.fetchUserGifts(cookie);

        res.status(200).send({
          success: true,
          data: gifts
        });
      } catch (error) {
        fastify.log.error({
          path: '/api/user/gifts',
          error: error.message,
          stack: error.stack
        });
        res.status(500).send({ error: error.message });
      }
    });

    // 首页路由
    fastify.get('/', (req, res) => {
      res.sendFile('index.html');
    });

    // 健康检查接口
    fastify.get('/api/health', (req, res) => {
      fastify.log.info('Health check request received');
      res.status(200).send({ success: true, message: 'Server is running' });
    });

    // 404处理
    fastify.setNotFoundHandler((req, res) => {
      fastify.log.info({ path: req.raw.url }, '404 request received');
      res.status(404).send('Not Found');
    });

    // 错误处理
    fastify.setErrorHandler((error, req, res) => {
      fastify.log.error({
        path: req.raw.url,
        error: error.message,
        stack: error.stack
      });
      res.status(500).send({ error: 'Internal Server Error' });
    });

    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`NZM Stats Server running at http://localhost:${port}`);
    console.log(`You can access it at http://106.54.46.168:${port}`);
    

  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

start();

// 全局错误处理
process.on('uncaughtException', (error) => {
  console.error({
    error: error.message,
    stack: error.stack
  }, 'Uncaught Exception');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error({
    reason: reason.message,
    stack: reason.stack
  }, 'Unhandled Rejection');
});