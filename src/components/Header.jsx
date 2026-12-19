import React, { useEffect, useState } from 'react';
import brand from '../brand.webp';
import { Link, NavLink } from 'react-router-dom';
import sumBy from 'lodash/sumBy.js';
import { useApp } from '../context/AppContext.jsx';

export default function Header() {
  const { cart } = useApp();
  const [scrolled, setScrolled] = useState(() => window.scrollY > 40);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const count = sumBy(cart, 'quantity');
  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container d-flex align-items-center justify-content-between">
        <Link to="/" className="brand" aria-label="Lumen Prints home">
          <img src={brand} alt="" className="brand-logo" />
          <span>Lumen Prints</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/cart" className="cart-link" data-testid="cart-link">
            <i className="fa-solid fa-bag-shopping" aria-hidden="true" /> Cart
            <span className="badge rounded-pill cart-count" data-testid="cart-count">{count}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
