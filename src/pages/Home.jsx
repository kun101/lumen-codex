import React, { useEffect, useRef, useState } from 'react';
import PrintImage from '../components/PrintImage.jsx';
import { avatarSources, smallImage } from '../lib/printImage.js';
import { Link } from 'react-router-dom';
import { sortProducts } from '../lib/search.js';
import { useCatalogue, useCarousel } from '../context/AppContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { CATEGORY_LABELS, formatPrice } from '../lib/format.js';
import { useReveal } from '../lib/useReveal.js';

function Hero({ hero }) {
  const background = hero.image === '/images/hero.png' ? undefined : { backgroundImage: `url(${hero.image})` };
  return (
    <section className="hero" style={background} data-testid="hero">
      <div className="container">
        <div className="hero-copy">
          <h1>{hero.title}</h1>
          <p className="lead">{hero.subtitle}</p>
          <Link to="/shop" className="btn btn-dark btn-lg">
            {hero.cta} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function FeaturedCarousel({ products }) {
  const { slide, setSlide } = useCarousel();
  const carousel = useRef(null);
  const nextImage = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const threshold = 0.25;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= threshold);
    }, { threshold });
    observer.observe(carousel.current);
    return () => observer.disconnect();
  }, []);
  const index = ((slide % products.length) + products.length) % products.length;
  // Fetch one slide ahead once a quarter of the carousel is visible.
  const next = (index + 1) % products.length;
  useEffect(() => {
    // Decoding is best effort. A fast navigation can replace the pending image.
    if (inView) nextImage.current?.decode().catch(() => {});
  }, [inView, next]);
  return (
    <div ref={carousel} className="featured-carousel" data-testid="featured-carousel">
      {products.map((p, i) => (
        <div key={p.id} className={`carousel-slide ${i === index ? 'active' : ''}`} aria-hidden={i !== index} data-testid="carousel-slide">
          <div className="row align-items-center g-5">
            <div className="col-md-6">
              <PrintImage
                home
                ref={i === next ? nextImage : null}
                loading={inView && i === next ? 'eager' : 'lazy'}
                width={p.imageWidth}
                height={p.imageHeight}
                image={p.image}
                alt={p.title}
                className="carousel-image"
              />
            </div>
            <div className="col-md-6">
              <p className="carousel-category">{CATEGORY_LABELS[p.category]}</p>
              <h3 className="carousel-title">{p.title}</h3>
              <p className="carousel-artist">by {p.artist}</p>
              <p className="carousel-description">{p.description.split('\n\n')[0]}</p>
              <p className="carousel-price">from {formatPrice(p.prices.A4)}</p>
              <Link to={`/product/${p.slug}`} className="btn btn-outline-dark" tabIndex={i === index ? 0 : -1}>View print</Link>
            </div>
          </div>
        </div>
      ))}
      <div className="carousel-controls">
        <button type="button" className="carousel-btn" aria-label="Previous slide" data-testid="carousel-prev" onClick={() => setSlide((s) => s - 1)}>
          <i className="fa-solid fa-chevron-left" aria-hidden="true" />
        </button>
        <div className="carousel-dots">
          {products.map((p, i) => (
            <button key={p.id} type="button" aria-label={`Show ${p.title}`} className={i === index ? 'active' : ''} onClick={() => setSlide(i)} />
          ))}
        </div>
        <button type="button" className="carousel-btn" aria-label="Next slide" data-testid="carousel-next" onClick={() => setSlide((s) => s + 1)}>
          <i className="fa-solid fa-chevron-right" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const { config, products, testimonials } = useCatalogue();
  useReveal();

  useEffect(() => {
    document.title = 'Lumen Prints — Generative art prints';
  }, []);

  const featured = products.filter((p) => p.featured);
  const newest = sortProducts(products, 'newest').slice(0, 8);
  const categories = Object.keys(CATEGORY_LABELS).map((key) => ({
    key,
    label: CATEGORY_LABELS[key],
    cover: products.find((p) => p.category === key),
    count: products.filter((p) => p.category === key).length,
  }));

  return (
    <>
      <Hero hero={config.hero} />

      <section className="section">
        <div className="container">
          <div className="section-heading reveal">
            <h2>Featured prints</h2>
            <p>Chosen by our curators this month.</p>
          </div>
          <FeaturedCarousel products={featured} />
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-heading reveal">
            <h2>Browse by style</h2>
          </div>
          <div className="row g-4">
            {categories.map((c) => (
              <div className="col-md-4" key={c.key}>
                <Link to={`/shop?cat=${c.key}`} className="category-tile reveal" data-testid={`category-tile-${c.key}`}>
                  <PrintImage home loading="lazy" image={c.cover.image} alt="" />
                  <span className="category-label">
                    {c.label} <small>{c.count} prints</small>
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading reveal d-flex justify-content-between align-items-end">
            <div>
              <h2>New arrivals</h2>
              <p>Fresh from the studio.</p>
            </div>
            <Link to="/shop?sort=newest" className="link-arrow">
              See all <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>
          <div className="row g-4" data-testid="new-arrivals">
            {newest.map((p) => (
              <div className="col-6 col-lg-3" key={p.id}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section promises">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-md-4 reveal">
              <i className="fa-solid fa-feather-pointed" aria-hidden="true" />
              <h3>Archival quality</h3>
              <p>310gsm cotton rag paper and pigment inks rated for 100+ years.</p>
            </div>
            <div className="col-md-4 reveal">
              <i className="fa-solid fa-truck-fast" aria-hidden="true" />
              <h3>Free shipping over $100</h3>
              <p>Shipped flat in rigid, plastic-free packaging.</p>
            </div>
            <div className="col-md-4 reveal">
              <i className="fa-solid fa-rotate-left" aria-hidden="true" />
              <h3>30-day returns</h3>
              <p>Not right for your wall? Send it back, no questions asked.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-heading reveal">
            <h2>Loved on walls everywhere</h2>
          </div>
          <div className="row g-4" data-testid="testimonials">
            {testimonials.map((t) => (
              <div className="col-md-6 col-lg-4" key={t.id}>
                <figure className="testimonial reveal">
                  <blockquote>“{t.quote}”</blockquote>
                  <figcaption>
                    <img
                      loading="lazy"
                      sizes="56px"
                      srcSet={avatarSources(t.avatar)}
                      src={smallImage(t.avatar)}
                      alt=""
                      className="testimonial-avatar"
                    />
                    <span>
                      <strong>{t.name}</strong>
                      <small>{t.location}</small>
                    </span>
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
