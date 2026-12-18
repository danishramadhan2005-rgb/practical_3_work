import { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';
import { AppError } from '../errors.js';

export function staffAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.header('X-Staff-Token');
  if (token !== config.staffToken) {
    return next(new AppError(401, 'Требуется токен сотрудника'));
  }
  next();
}