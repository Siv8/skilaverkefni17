import { Request, Response } from 'express';
import { createReview, getReviewsByMovieId } from '../models/revieModel.js';
import { UserTokenPayload } from '../models/userModel';

interface AuthenticatedRequest extends Request {
  user?: UserTokenPayload;
}

// POST /api/movies/:movieId/reviews
export const createReviewController = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const { rating, comment } = req.body;
    const movieId = parseInt(req.params.movieId, 10);

    if (!req.user) {
      return res.status(401).json({ error: 'Þú þarft að vera innskráður' });
    }

    if (!movieId || Number.isNaN(movieId)) {
      return res.status(400).json({ error: 'Ógilt eða vantar movieId' });
    }

    if (rating === undefined || rating === null) {
      return res.status(400).json({ error: 'rating er skilyrt' });
    }

    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res
        .status(400)
        .json({ error: 'rating verður að vera heiltala á bilinu 1–5' });
    }

    const review = await createReview({
      movie_id: movieId,
      user_id: req.user.sub,
      rating: numericRating,
      comment,
    });

    return res.status(201).json(review);
  } catch (error) {
    console.error('Villa við að búa til umsögn:', error);
    return res.status(500).json({ error: 'Eitthvað fór úrskeiðis' });
  }
};


export const getReviewsForMovieController = async (req: Request, res: Response) => {
  try {
    const movieId = parseInt(req.params.movieId, 10);

    if (!movieId || Number.isNaN(movieId)) {
      return res.status(400).json({ error: 'Ógilt eða vantar movieId' });
    }

    const reviews = await getReviewsByMovieId(movieId);

    return res.json(reviews);
  } catch (error) {
    console.error('Villa við að sækja umsagnir:', error);
    return res.status(500).json({ error: 'Eitthvað fór úrskeiðis' });
  }
};