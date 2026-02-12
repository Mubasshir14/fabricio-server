import { Router } from 'express';
import { UserRole } from '../User/user.interface';
import auth from '../../app/middlewares/auth';
import { SubscriberController } from './subscriber.controller';
import validateRequest from '../../app/middlewares/validateRequest';
import { subscriberValidationSchema } from './subscriber.validation';

const router = Router();

router.get('/', auth(UserRole.ADMIN), SubscriberController.getAllSubscriber);
router.post(
  '/',
  validateRequest(subscriberValidationSchema),
  SubscriberController.createSubscriber,
);
router.delete(
  '/:id',
  auth(UserRole.ADMIN),
  SubscriberController.deleteSubscriber,
);

export const SubscriberRoutes = router;
