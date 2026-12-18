import { Router } from 'express';
import { prisma } from '../db.js';
import { AppError } from '../errors.js';
import { staffAuth } from '../middleware/staffAuth.js';

export const staffRouter = Router();
staffRouter.use(staffAuth);

// Очередь: заказы в статусе NEW, самые старые первыми (FIFO)
staffRouter.get('/queue', async (_req, res) => {
  const orders = await prisma.order.findMany({
    where: { status: 'NEW' },
    orderBy: { createdAt: 'asc' },
    include: { items: { include: { flower: true } } },
  });
  res.json(orders);
});

// Взять следующий заказ: NEW -> ASSEMBLING (защита от гонки)
staffRouter.post('/orders/:id/take', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await prisma.order.updateMany({
      where: { id, status: 'NEW' },
      data: { status: 'ASSEMBLING' },
    });
    if (result.count === 0) throw new AppError(409, 'Заказ уже взят или не в очереди');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Собирается -> в пути
staffRouter.post('/orders/:id/deliver', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await prisma.order.updateMany({
      where: { id, status: 'ASSEMBLING' },
      data: { status: 'DELIVERING' },
    });
    if (result.count === 0) throw new AppError(409, 'Неверный статус для передачи курьеру');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// В пути -> вручён
staffRouter.post('/orders/:id/complete', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await prisma.order.updateMany({
      where: { id, status: 'DELIVERING' },
      data: { status: 'DELIVERED' },
    });
    if (result.count === 0) throw new AppError(409, 'Неверный статус для отметки доставки');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Вручён -> оплачен (только один раз, сумма берётся из заказа)
staffRouter.post('/orders/:id/pay', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await prisma.order.updateMany({
      where: { id, status: 'DELIVERED' },
      data: { status: 'PAID' },
    });
    if (result.count === 0) throw new AppError(409, 'Оплата возможна только для доставленного заказа и только один раз');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Отмена сотрудником: ASSEMBLING/DELIVERING -> CANCELLED, цветы возвращаются на склад
staffRouter.post('/orders/:id/cancel', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw new AppError(404, 'Заказ не найден');
    if (!['ASSEMBLING', 'DELIVERING'].includes(order.status)) {
      throw new AppError(409, 'Отмена невозможна в текущем статусе');
    }
    await prisma.$transaction(async (tx) => {
      const items = await tx.orderItem.findMany({ where: { orderId: id } });
      for (const it of items) {
        await tx.flower.update({
          where: { id: it.flowerId },
          data: { stock: { increment: it.quantity } },
        });
      }
      await tx.order.update({ where: { id }, data: { status: 'CANCELLED' } });
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});