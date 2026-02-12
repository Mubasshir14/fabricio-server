import express from 'express';
import auth from '../../app/middlewares/auth';
import { ReviewController } from './review.controller';
import { UserRole } from '../User/user.interface';

const router = express.Router();

// API: /api/v1/review/............

// Post comment with product id
router.post('/', auth(UserRole.USER), ReviewController.createReview);
// Get All review
router.get('/', ReviewController.getReview);
// Get Product Based Review
router.get('/product/:id', ReviewController.getProductReview);
// Get Single Review
router.get('/:id', ReviewController.getProductReview);
// Delete Review
router.delete('/:id', auth(UserRole.ADMIN), ReviewController.deleteReviewFromDB);

export const ReviewRoutes = router;
