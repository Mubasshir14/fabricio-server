import { Router } from 'express';
import { DeliverChargeController } from './deliveryCharge.controller';
import auth from '../../app/middlewares/auth';
import { UserRole } from '../User/user.interface';
import validateRequest from '../../app/middlewares/validateRequest';
import { deliverChargeBaseSchema } from './deliveryCharge.validation';

const router = Router();

router.get(
  '/',
  DeliverChargeController.getDeliveryCharge,
);

router.put(
  '/:id',
  auth(UserRole.ADMIN),
  validateRequest(deliverChargeBaseSchema),
  DeliverChargeController.deliveryCharge,
);

export const DeliveryChargeRoutes = router;
