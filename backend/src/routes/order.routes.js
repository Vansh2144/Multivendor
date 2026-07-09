import express from 'express';
import { 
  getCart, 
  addToCart, 
  updateCartQuantity, 
  removeFromCart, 
  checkout, 
  getMyOrders, 
  getVendorOrders, 
  updateOrderStatus,
  getNotifications,
  markNotificationsRead
} from '../controllers/order.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = express.Router();

// Cart operations (Consumer only)
router.get('/cart', authenticate, authorize('CONSUMER'), getCart);
router.post('/cart', authenticate, authorize('CONSUMER'), addToCart);
router.put('/cart/:id', authenticate, authorize('CONSUMER'), updateCartQuantity);
router.delete('/cart/:id', authenticate, authorize('CONSUMER'), removeFromCart);

// Checkout (Consumer only)
router.post('/checkout', authenticate, authorize('CONSUMER'), checkout);

// Consumer Orders (Consumer only)
router.get('/my-orders', authenticate, authorize('CONSUMER'), getMyOrders);

// Vendor Orders (Vendor only)
router.get('/vendor-orders', authenticate, authorize('VENDOR'), getVendorOrders);

// Order status update (Vendor or Admin)
router.put('/status/:orderId', authenticate, authorize('VENDOR', 'ADMIN'), updateOrderStatus);

// Notifications (Protected, any user role)
router.get('/notifications', authenticate, getNotifications);
router.post('/notifications/read', authenticate, markNotificationsRead);

export default router;
