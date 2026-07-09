import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization token required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'multimart_jwt_secret_token_key_987654321_abcdef');

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { vendorProfile: true }
    });

    if (!user) {
      return res.status(401).json({ error: 'User not found or deleted' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
