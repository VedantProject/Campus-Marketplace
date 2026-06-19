import jwt from 'jsonwebtoken';

import {env} from '../config/env.js';
import User from '../models/User.js';
import {AppError} from '../utils/appError.js';
import {asyncHandler} from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.split(' ')[1] : null;

  if (!token) throw new AppError('Authentication required', 401);

  const decoded = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(decoded.id).select('-password');

  if (!user || user.status === 'suspended') {
    throw new AppError('Account unavailable', 401);
  }

  req.user = user;
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new AppError(
        'You do not have permission to perform this action', 403);
  }
  next();
};
