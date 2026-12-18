import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { createOrder } from '../services/orderService.js';
import { AppError } from '../errors.js';

export const ordersRouter = Router();

const schema = z.object({
  customerName: z.string().min(1, 'Укажите имя'),
  phone: z.string().min(5, 'Некорректный телефон'),
  address: z.string().min(1, 'Укажите адрес'),
  items: z.array(z.object({
    flowerId: z.number().int().positive(),
    quantity: z.number().int().positive(),
  })).min(1, 'Корзина пуста'),
});

ordersRouter.post('/', async (req, res, next) => {
  try {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, parsed.error.issues[0]?.message ?? 'Некорректные данные');
    const result = await createOrder(parsed.data);
    res.status(201).json(result);
  } catch (e) { next(e); }
});

ordersRouter.get('/:code', async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { trackingCode: req.params.code },
      include: { items: { include: { flower: true } } },
    });
    if (!order) throw new AppError(404, 'Заказ не найден');

    let queuePosition: number | null = null;
    if (order.status === 'NEW') {
      const ahead = await prisma.order.count({
        where: { status: 'NEW', createdAt: { lt: order.createdAt } },
      });
      queuePosition = ahead + 1;
    }

    res.json({ ...order, queuePosition });
  } catch (e) { next(e); }
});

ordersRouter.post('/:code/cancel', async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { trackingCode: req.params.code } });
    if (!order) throw new AppError(404, 'Заказ не найден');
    if (order.status !== 'NEW') throw new AppError(409, 'Заказ уже нельзя отменить');

    await prisma.$transaction(async (tx) => {
      const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
      for (const it of items) {
        await tx.flower.update({
          where: { id: it.flowerId },
          data: { stock: { increment: it.quantity } },
        });
      }
      await tx.order.update({ where: { id: order.id }, data: { status: 'CANCELLED' } });
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});