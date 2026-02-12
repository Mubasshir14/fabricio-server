import { Router } from 'express';
import { UserRole } from '../User/user.interface';
import auth from '../../app/middlewares/auth';
import { couponController } from './coupon.controller';

const router = Router();

router.get('/', auth(UserRole.ADMIN), couponController.getAllCoupon);

router.post('/', auth(UserRole.ADMIN), couponController.createCoupon);

router.post('/discount', couponController.getCouponDiscount);

router.get(
  '/:couponCode',
  auth(UserRole.ADMIN),
  couponController.getCouponByCode,
);

router.patch('/:couponId', auth(UserRole.ADMIN), couponController.updateCoupon);

router.delete(
  '/:couponId',
  auth(UserRole.ADMIN),
  couponController.deleteCoupon,
);

export const CouponRoutes = router;
