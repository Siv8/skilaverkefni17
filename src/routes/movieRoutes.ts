import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import {
  getMovies,
  getMovie,
  createMovieController,
  updateMovieController,
  deleteMovieController,
} from '../controllers/movieController.js';
import {
  createReviewController,
  getReviewsForMovieController,
} from '../controllers/reviewController.js';
import { UserTokenPayload } from '../models/userModel';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw Error('Missing JWT_SECRET in environment');
}

interface AuthenticatedRequest extends Request {
  user?: UserTokenPayload;
}

// Middleware til að athuga JWT token
const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split('Bearer ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Enginn token fannst' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Tryggja að þetta sé object og hafi sub/email/role
    if (typeof decoded !== 'object' || !('sub' in decoded)) {
      return res.status(403).json({ error: 'Ógilt token' });
    }

    // Nú leyfum við TS að kasta á öruggan hátt
    req.user = decoded as unknown as UserTokenPayload;

    return next();
  } catch (e) {
    console.error('JWT verify villa:', e);
    return res.status(403).json({ error: 'Ógilt token' });
  }
};

router.get('/', getMovies);
router.get('/:id', getMovie);
router.post('/', createMovieController);
router.put('/:id', updateMovieController);
router.delete('/:id', deleteMovieController);

// Nýr endpoint til að sækja umsagnir fyrir ákveðna mynd (óverndað)
router.get('/:movieId/reviews', getReviewsForMovieController);

// Nýr endpoint til að búa til umsögn (verndaður með JWT)
router.post('/:movieId/reviews', authenticate, createReviewController);

export default router;
