import 'dotenv/config';
import './config/env';
import express from 'express';
import { corsMiddleware } from './middleware/cors';
import { requestContext } from './middleware/requestContext';
import { authRateLimiter, apiRateLimiter } from './middleware/rateLimit';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';
import familyRoutes from './routes/family.routes';
import memberRoutes from './routes/member.routes';
import recordRoutes from './routes/record.routes';
import uploadRoutes from './routes/upload.routes';

const app = express();

app.use(corsMiddleware);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: false }));
app.use(express.raw({ limit: '50mb' }));

app.use(requestContext);

app.use('/api/auth', authRateLimiter, authRoutes);
app.use('/api', apiRateLimiter);
app.use('/api/families', familyRoutes);
app.use('/api/families/:familyId/members', memberRoutes);
app.use('/api/documents', recordRoutes);
app.use('/api/upload', uploadRoutes);

app.use(errorHandler);

if (require.main === module) {
  const PORT = process.env.PORT ?? 3000;
  app.listen(PORT, () => process.stdout.write(`Server running on port ${PORT}\n`));
}

export default app;
