import express from 'express';
import { 
  getAllProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  addReview,
  getCategories
} from '../controllers/product.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = express.Router();

router.get('/', getAllProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

router.post('/', authenticate, authorize('VENDOR'), createProduct);
router.put('/:id', authenticate, authorize('VENDOR'), updateProduct);
router.delete('/:id', authenticate, authorize('VENDOR'), deleteProduct);

router.post('/:productId/reviews', authenticate, authorize('CONSUMER'), addReview);

export default router;
