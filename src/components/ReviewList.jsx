import React, { useEffect, useState } from 'react';
import moment from 'moment';
import Stars from './Stars.jsx';
import { reveal } from '../lib/useReveal.js';

function reviewDate(date) {
  // Catalogue dates represent local midnight. Skip general ISO parsing for this format.
  const created = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? moment([Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8))])
    : moment(date);
  return { long: created.format('LL'), relative: created.fromNow() };
}

const ReviewItem = React.memo(function ReviewItem({ review }) {
  const date = reviewDate(review.createdAt);
  return (
    <li className="review reveal" data-testid="review-item">
      <div className="review-head">
        <Stars rating={review.rating} />
        <strong className="review-title">{review.title}</strong>
      </div>
      <p className="review-body">{review.body}</p>
      <p className="review-meta">
        {review.author}
        {review.verified && <span className="verified"><i className="fa-solid fa-circle-check" aria-hidden="true" /> Verified buyer</span>}
        <span>Size {review.size}</span>
        <time dateTime={review.createdAt} title={date.long}>{date.relative}</time>
        <span className="helpful"><i className="fa-regular fa-thumbs-up" aria-hidden="true" /> {review.helpful}</span>
      </p>
    </li>
  );
});

export default function ReviewList({ reviews }) {
  const [count, setCount] = useState(5);
  // Fill the space at the button first. Render the rest in interruptible batches.
  const firstBatch = 3;
  const batchSize = 10;

  useEffect(() => {
    if (count === 5) return;
    reveal();
    if (count >= reviews.length) return;
    const frame = requestAnimationFrame(() => {
      React.startTransition(() => setCount(count + batchSize));
    });
    return () => cancelAnimationFrame(frame);
  }, [count, reviews]);

  return (
    <>
      <ul className="review-list" data-testid="review-list">
        {reviews.slice(0, count).map((r) => (
          <ReviewItem key={r.id} review={r} />
        ))}
      </ul>
      {count === 5 && reviews.length > 5 && (
        <button type="button" className="btn btn-outline-dark" onClick={() => setCount(5 + firstBatch)} data-testid="show-all-reviews">
          Show all {reviews.length} reviews
        </button>
      )}
    </>
  );
}
