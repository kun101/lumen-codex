import React from 'react';
import { cardSources, printImage } from '../lib/printImage.js';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { formatPrice } from '../lib/format.js';
import Stars from './Stars.jsx';

function ProductCard({ product }) {
  const { newArrivalIds } = useApp();
  const isNew = newArrivalIds.has(product.id);
  return (
    <article className="product-card reveal" data-testid="product-card" data-slug={product.slug}>
      <Link to={`/product/${product.slug}`} className="product-card-link">
        <div className="product-card-media">
          <img
            loading="lazy"
            width={product.imageWidth}
            height={product.imageHeight}
            sizes="auto, 50vw"
            srcSet={cardSources(product)}
            src={printImage(product.image)}
            alt={product.title}
            data-testid="product-image"
          />
          {isNew && <span className="badge-new">New</span>}
        </div>
        <div className="product-card-body">
          <h3 className="product-card-title">{product.title}</h3>
          <p className="product-card-artist">{product.artist}</p>
          <div className="product-card-meta">
            <Stars rating={product.rating} />
            <span className="review-count">({product.reviewCount})</span>
          </div>
          <p className="product-card-price" data-testid="card-price">from {formatPrice(product.prices.A4)}</p>
        </div>
      </Link>
    </article>
  );
}

export default React.memo(ProductCard);
