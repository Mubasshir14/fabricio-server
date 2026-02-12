import { Router } from 'express';
import { DeliveryManController } from './deliveryman.controller';
import auth from '../../app/middlewares/auth';
import { UserRole } from '../User/user.interface';
import validateRequest from '../../app/middlewares/validateRequest';
import { DeliveryManValidation } from './deliveryman.validation';

const router = Router();

router.get('/', auth(UserRole.ADMIN), DeliveryManController.getAllDeliveryMan);
router.post(
  '/',
  validateRequest(DeliveryManValidation.deliveryManValidationSchema),
  DeliveryManController.createDeliveryMan,
);

router.patch(
  '/:id',
  auth(UserRole.ADMIN),
  DeliveryManController.updateDeliveryManRequest,
);

export const DeliveryManRoutes = router;
