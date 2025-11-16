import db from '../config/db.js';

export interface Review {
  id?: number;
  rating: number;
  comment?: string | null;
  movie_id: number;
  user_id: number;
  created_at?: Date;
}

export interface ReviewWithUser extends Review {
  user_email: string;
}

export interface CreateReviewInput {
  movie_id: number;
  user_id: number;
  rating: number;
  comment?: string;
}

export const createReview = async (input: CreateReviewInput): Promise<Review> => {
  const { movie_id, user_id, rating, comment } = input;

  return await db.one(
    `
    INSERT INTO reviews (movie_id, user_id, rating, comment)
    VALUES ($1, $2, $3, $4)
    RETURNING *
    `,
    [movie_id, user_id, rating, comment ?? null]
  );
};

export const getReviewsByMovieId = async (
  movieId: number
): Promise<ReviewWithUser[]> => {
  return await db.any(
    `
    SELECT
      r.*,
      u.email AS user_email
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.movie_id = $1
    ORDER BY r.created_at DESC
    `,
    [movieId]
  );
};