import express from 'express';
import { config } from './config.js';
import { flowersRouter } from './routes/flowers.js';
import { ordersRouter } from './routes/orders.js';
import { staffRouter } from './routes/staff.js';
import { errorHandler } from './errors.js';

const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/flowers', flowersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/staff', staffRouter);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`API запущен на http://localhost:${config.port}`);
});