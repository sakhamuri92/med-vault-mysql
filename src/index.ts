import 'dotenv/config';
import './config/env';
import express, { Request, Response } from 'express';
import { corsMiddleware } from './middleware/cors';
import { requestContext } from './middleware/requestContext';
import { authRateLimiter, apiRateLimiter } from './middleware/rateLimit';
import { errorHandler } from './middleware/errorHandler';
import { connectDatabase, syncDatabase } from './config/database';
import { logger } from './config/logger';
import authRoutes from './routes/auth.routes';
import familyRoutes from './routes/family.routes';
import memberRoutes from './routes/member.routes';
import recordRoutes from './routes/record.routes';
import uploadRoutes from './routes/upload.routes';

const app = express();

// Middleware stack - order matters for security
app.use(corsMiddleware);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: false }));
app.use(express.raw({ limit: '50mb' }));
app.use(requestContext);

// Rate limiting (skip in development for easier testing)
if (process.env.NODE_ENV === 'production') {
  app.use('/api/v2/auth', authRateLimiter, authRoutes);
  app.use('/api/v2', apiRateLimiter);
} else {
  app.use('/api/v2/auth', authRoutes);
}

// Routes
app.use('/api/v2/families', familyRoutes);
app.use('/api/v2/families/:familyId/members', memberRoutes);
app.use('/api/v2/documents', recordRoutes);
app.use('/api/v2/members/:memberId/documents', recordRoutes);
app.use('/api/v2/upload', uploadRoutes);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler (must be last middleware)
app.use(errorHandler);

// Start server
async function main() {
  try {
    logger.info('Starting MedVault backend server...');

    await connectDatabase();
    logger.info('Database connected successfully');

    await syncDatabase();
    logger.info('Database synchronized');

    const PORT = process.env.PORT ?? 3000;
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server', {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export default app;
