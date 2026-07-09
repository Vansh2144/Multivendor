import express from 'express';
import { 
  getVendorProfile, 
  getVendorDashboardStats, 
  getAdminDashboardStats, 
  getAllVendors,
  updateVendorStatus,
  updateVendorCommission
} from '../controllers/vendor.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = express.Router();

// Public vendor profile lookup
router.get('/profile/:id', getVendorProfile);

// Protected dashboard stats
router.get('/dashboard/stats', authenticate, authorize('VENDOR'), getVendorDashboardStats);
router.get('/admin/stats', authenticate, authorize('ADMIN'), getAdminDashboardStats);

// Admin-only actions
router.get('/admin/vendors', authenticate, authorize('ADMIN'), getAllVendors);
router.put('/admin/vendors/:id/status', authenticate, authorize('ADMIN'), updateVendorStatus);
router.put('/admin/vendors/:id/commission', authenticate, authorize('ADMIN'), updateVendorCommission);

export default router;
