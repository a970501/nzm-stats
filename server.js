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

// 辅助函数：转换请求对象以兼容现有模块
function adaptRequest(req) {
  // 构造完整的 URL
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const host = req.headers['host'] || 'localhost:3002';
  const fullUrl = `${protocol}://${host}${req.raw.url}`;

  return {
    headers: {
      get: (name) => req.headers[name.toLowerCase()]
    },
    query: req.query,
    url: fullUrl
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