export const config = {
  port: Number(process.env.PORT ?? 3000),
  staffToken: process.env.STAFF_TOKEN ?? 'staff-secret-token',
};