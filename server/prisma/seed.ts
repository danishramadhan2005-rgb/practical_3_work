import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const flowers = [
    { name: 'Роза красная', price: 190, stock: 50, emoji: '🌹' },
    { name: 'Пион розовый', price: 350, stock: 20, emoji: '🌸' },
    { name: 'Тюльпан жёлтый', price: 120, stock: 80, emoji: '🌷' },
    { name: 'Хризантема белая', price: 150, stock: 40, emoji: '💮' },
    { name: 'Лилия оранжевая', price: 280, stock: 15, emoji: '🌺' },
  ];

  for (const f of flowers) {
    await prisma.flower.create({ data: f });
  }
  console.log('Seed selesai: 5 bunga ditambahkan');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
