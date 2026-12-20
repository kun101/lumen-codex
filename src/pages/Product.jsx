import React, { useEffect, useState } from 'react';
import PrintImage from '../components/PrintImage.jsx';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Stars from '../components/Stars.jsx';
import NotFound from './NotFound.jsx';
import { CATEGORY_LABELS, SIZE_LABELS, formatPrice } from '../lib/format.js';
import { useReveal } from '../lib/useReveal.js';

const PriceHistory = React.lazy(() => import('../components/PriceHistory.jsx'));

export default function Product() {
  const { slug } = useParams();
  const { addToCart } = useApp();
  const [{ product, ReviewList }, setDetails] = useState({});
  const [size, setSize] = useState('A4');
  const [quantity, setQuantity] = useState(1);
  useReveal();

  useEffect(() => {
    setDetails({});
    setSize('A4');
    setQuantity(1);
    // Fetch the review renderer and its date library alongside the product.
    let current = true;
    Promise.all([
      fetch(`/api/products/${slug}`).then((r) => (r.ok ? r.json() : null)),
      import('../components/ReviewList.jsx'),
    ]).then(([product, { default: ReviewList }]) => {
      if (current) setDetails({ product, ReviewList });
    });
    return () => { current = false; };
  }, [slug]);

  useEffect(() => {
    if (product) document.title = `${product.title} by ${product.artist} — Lumen Prints`;
  }, [product]);

  if (product === undefined) {
    return (
      <div className="container page-spinner" role="status">
        <div className="spinner-border" aria-hidden="true" />
        <span className="visually-hidden">Loading print…</span>
      </div>
    );
  }
  if (product === null) return <NotFound />;

  const histogram = [0, 0, 0, 0, 0, 0];
  for (const review of product.reviews) histogram[review.rating]++;
  const soldPct = Math.round((product.edition.sold / product.edition.size) * 100);

  return (
    <div className="container product-page">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/shop">Shop</Link> <span aria-hidden="true">/</span>{' '}
        <Link to={`/shop?cat=${product.category}`}>{CATEGORY_LABELS[product.category]}</Link> <span aria-hidden="true">/</span>{' '}
        <span>{product.title}</span>
      </nav>

      <div className="row g-5">
        <div className="col-lg-7">
          <div className="product-media">
            <PrintImage detail width={product.imageWidth} height={product.imageHeight} image={product.image} alt={product.title} className="product-main-image" data-testid="product-image" />
          </div>
        </div>
        <div className="col-lg-5">
          <div className="product-info">
            <h1 data-testid="product-title">{product.title}</h1>
            <p className="product-artist">by {product.artist}</p>
            <a href="#reviews" className="product-rating">
              <Stars rating={product.rating} /> <span>{product.rating.toFixed(1)} · {product.reviewCount} reviews</span>
            </a>
            <p className="product-price" data-testid="product-price">{formatPrice(product.prices[size])}</p>

            <div className="size-options" role="group" aria-label="Size">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`size-option ${size === s ? 'selected' : ''}`}
                  aria-pressed={size === s}
                  onClick={() => setSize(s)}
                  data-testid={`size-${s}`}
                >
                  <strong>{s}</strong>
                  <small>{SIZE_LABELS[s]}</small>
                </button>
              ))}
            </div>

            <div className="buy-row">
              <label className="visually-hidden" htmlFor="quantity">Quantity</label>
              <input
                id="quantity"
                type="number"
                min="1"
                max="10"
                className="form-control quantity-input"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                data-testid="quantity-input"
              />
              <button type="button" className="btn btn-dark btn-lg flex-grow-1" onClick={() => addToCart(product, size, quantity)} data-testid="add-to-cart">
                <i className="fa-solid fa-bag-shopping" aria-hidden="true" /> Add to cart
              </button>
            </div>

            <div className="edition">
              <div className="d-flex justify-content-between">
                <span>Limited edition of {product.edition.size}</span>
                <span data-testid="edition-sold">{product.edition.sold} sold</span>
              </div>
              <div className="progress" role="progressbar" aria-valuenow={soldPct} aria-valuemin="0" aria-valuemax="100" aria-label="Edition sold">
                <div className="progress-bar" style={{ width: `${soldPct}%` }} />
              </div>
            </div>

            <ul className="product-perks">
              <li><i className="fa-solid fa-feather-pointed" aria-hidden="true" /> 310gsm cotton rag, pigment inks</li>
              <li><i className="fa-solid fa-truck-fast" aria-hidden="true" /> Ships in 3–5 days · free over $100</li>
              <li><i className="fa-solid fa-rotate-left" aria-hidden="true" /> 30-day returns</li>
            </ul>
          </div>
        </div>
      </div>

      <section className="product-section row g-5">
        <div className="col-lg-7">
          <h2>About this print</h2>
          {product.description.split('\n\n').map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
        <div className="col-lg-5">
          <h2>Price history</h2>
          <React.Suspense fallback={<div className="price-chart" aria-hidden="true" />}>
            <PriceHistory history={product.priceHistory} />
          </React.Suspense>
        </div>
      </section>

      <section className="product-section">
        <h2>See it on a wall</h2>
        <div className="room-preview" data-testid="room-preview">
          <div className="room-frame">
            <PrintImage detail image={product.image} alt={`${product.title} framed on a living room wall`} />
          </div>
        </div>
      </section>

      <section className="product-section" id="reviews">
        <h2>Reviews</h2>
        <div className="row g-5">
          <div className="col-lg-4">
            <div className="review-summary">
              <p className="review-average" data-testid="rating-average">{product.rating.toFixed(1)}</p>
              <Stars rating={product.rating} />
              <p className="text-muted">{product.reviewCount} reviews</p>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = histogram[star];
                return (
                  <div className="histogram-row" key={star}>
                    <span>{star}★</span>
                    <div className="progress"><div className="progress-bar" style={{ width: `${(count / product.reviewCount) * 100}%` }} /></div>
                    <span>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="col-lg-8">
            <ReviewList key={product.id} reviews={product.reviews} />
          </div>
        </div>
      </section>

      <section className="product-section">
        <h2>You may also like</h2>
        <div className="row g-4" data-testid="related-products">
          {product.related.map((p) => (
            <div className="col-6 col-lg-3" key={p.id}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
