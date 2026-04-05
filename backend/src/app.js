import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import routes from './routes/index.js';
import { openApiSpec } from './config/openapi.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

if (process.env.VERCEL) {
  app.set('trust proxy', 1);
}

/** Swagger UI before helmet so CSP does not block inline scripts in the bundled UI */
app.get('/openapi.json', (_req, res) => {
  res.json(openApiSpec);
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.use(helmet());
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  message: { success: false, error: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

app.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

/** Avoid confusing 404 when opening the server root or `/api` in a browser */
app.get('/', (_req, res) => {
  res.json({
    success: true,
    service: 'Finance Data Processing & Access Control API',
    docs: 'Interactive API docs: GET /api-docs (Swagger UI). OpenAPI JSON: GET /openapi.json',
    health: '/health',
    apiInfo: '/api/info',
    swaggerUi: '/api-docs',
    openApiJson: '/openapi.json',
  });
});

const apiInfoPayload = {
  success: true,
  base: '/api',
  routes: {
    auth: { register: 'POST /api/auth/register', login: 'POST /api/auth/login' },
    users: { list: 'GET /api/users', update: 'PATCH /api/users/:id (Admin)' },
    financialRecords: {
      list: 'GET /api/financial-records',
      create: 'POST /api/financial-records (Admin)',
    },
    dashboard: {
      summary: 'GET /api/dashboard/summary',
      trends: 'GET /api/dashboard/trends',
      recent: 'GET /api/dashboard/recent',
    },
  },
  note: 'All routes except /api/auth/* require Authorization: Bearer <token>',
  swaggerUi: '/api-docs',
  openApiJson: '/openapi.json',
};

app.get('/api', (_req, res) => {
  res.json(apiInfoPayload);
});

app.get('/api/info', (_req, res) => {
  res.json(apiInfoPayload);
});

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
