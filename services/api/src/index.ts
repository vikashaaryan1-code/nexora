import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { aiAndWorkflowRouter } from './routes/aiAndWorkflowRoutes.js';
import { automationRouter } from './routes/automationRoutes.js';
import { crmAndOpsRouter } from './routes/crmAndOpsRoutes.js';
import { growthAndBotRouter } from './routes/growthAndBotRoutes.js';
import { paymentRouter } from './routes/paymentRoutes.js';
import { publicRouter } from './routes/publicRoutes.js';
import { AuthenticatedRequest } from './middleware/auth.js';
import { startDailyAutonomousGrowthScheduler } from './services/autonomousGrowthEngine.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));

// Security headers: prevent caching of authenticated API responses
app.use('/api/v1', (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  next();
});

// Attach request ID
app.use((req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  req.requestId = `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  next();
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: '@agency/api', version: 'v1' });
});

app.use('/api/v1', publicRouter);
app.use('/api/v1', automationRouter);
app.use('/api/v1', growthAndBotRouter);
app.use('/api/v1', paymentRouter);
app.use('/api/v1', crmAndOpsRouter);
app.use('/api/v1', aiAndWorkflowRouter);

app.use((err: Error, req: AuthenticatedRequest, res: Response, _next: NextFunction) => {
  console.error('[API Error]', err);
  res.status(500).json({
    success: false,
    data: null,
    meta: { request_id: req.requestId || 'req-500', api_version: 'v1' },
    error: { code: 'INTERNAL_ERROR', message: err.message || 'Unexpected server error' },
  });
});

app.listen(PORT, () => {
  console.log(`Agency OS API running on http://localhost:${PORT}/api/v1`);
  startDailyAutonomousGrowthScheduler();
});
