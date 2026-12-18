import { prisma } from '../db.js';
import { AppError } from '../errors.js';
import { randomBytes } from 'node:crypto';

export async function createOrder(input: {
  customerName: string;
  phone: string;
  address: string;
  items: { flowerId: number; quantity: number }[];
}) {
  // Защита от ложных заказов: не более 3 заказов в час с одного телефона
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recent = await prisma.order.count({
    where: { phone: input.phone, createdAt: { gte: hourAgo } },
  });
  if (recent >= 3) {
    throw new AppError(429, 'Слишком много заказов с этого номера. Попробуйте позже.');
  }

  return prisma.$transaction(async (tx) => {
    let total = 0;
    const itemsData: { flowerId: number; quantity: number; priceAtOrder: number }[] = [];

    for (const item of input.items) {
      const flower = await tx.flower.findUnique({ where: { id: item.flowerId } });
      if (!flower) throw new AppError(404, `Цветок ${item.flowerId} не найден`);

      const res = await tx.flower.updateMany({
        where: { id: item.flowerId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (res.count === 0) throw new AppError(409, `Недостаточно цветов: ${flower.name}`);

      total += flower.price * item.quantity;
      itemsData.push({ flowerId: item.flowerId, quantity: item.quantity, priceAtOrder: flower.price });
    }

    const trackingCode = randomBytes(6).toString('hex');
    const order = await tx.order.create({
      data: {
        trackingCode,
        totalAmount: total,
        customerName: input.customerName,
        phone: input.phone,
        address: input.address,
        items: { create: itemsData },
      },
    });
    return { orderId: order.id, trackingCode, totalAmount: total };
  });
}