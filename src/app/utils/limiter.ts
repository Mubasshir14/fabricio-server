import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'Fail',
    message: 'Too many requests. Please try again later.',
  },
});

export default limiter;
