import { Router } from 'express';
import { OrderController } from './order.controller';
import { UserRole } from '../User/user.interface';
import auth from '../../app/middlewares/auth';
import validateRequest from '../../app/middlewares/validateRequest';
import { OrderSchemaZod, updateOrderStatusSchema } from './order.validation';

const router = Router();

router.get('/', auth(UserRole.ADMIN), OrderController.getAllOrders);
router.get(
  '/dashboard-orders',
  auth(UserRole.ADMIN),
  OrderController.getAllDashboardOrdersData,
);

router.get('/my-orders', auth(UserRole.USER), OrderController.getMyOrders);

router.get(
  '/:id',
  auth(UserRole.ADMIN, UserRole.USER),
  OrderController.getOrderDetails,
);

router.get(
  "/delivery-man-orders/:email",
  auth(UserRole.DELIVERY_MAN),
  OrderController.getDeliveryManOrders
);


router.get(
  '/track/:trxId',
  auth(UserRole.ADMIN, UserRole.USER),
  OrderController.trackOrderPayment,
);

router.get(
  '/track-order/:trxId',
  OrderController.trackOrders,
);

router.post(
  '/',
  auth(UserRole.USER),
  validateRequest(OrderSchemaZod),
  OrderController.createOrder,
);

router.patch(
  '/cancelled',
  auth(UserRole.USER),
  OrderController.cancelOrderByUser,
);

router.patch(
  '/update-status/:id',
  auth(UserRole.ADMIN, UserRole.DELIVERY_MAN),
  validateRequest(updateOrderStatusSchema),
  OrderController.changeOrderStatus,
);

export const OrderRoutes = router;
