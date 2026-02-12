import express from 'express';

import { AuthController } from './auth.controller';

const router = express.Router();

router.post('/login', AuthController.userLogin);

router.post('/forget-password', AuthController.forgetPassword);

router.post('/reset-password/:token', AuthController.resetPassword);

export const AuthRoutes = router;
