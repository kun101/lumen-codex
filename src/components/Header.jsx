import React, { useEffect, useState } from 'react';
import brand2x from '../brand-2x.webp';
import brand3x from '../brand-3x.webp';
import brand from '../brand.webp';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function Header() {
  const { cart } = useApp();
  const [scrolled, setScrolled] = useState(() => window.scrollY > 40);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container d-flex align-items-center justify-content-between">
        <Link to="/" className="brand" aria-label="Lumen Prints home">
          <img src={brand} srcSet={`${brand2x} 2x, ${brand3x} 3x, ${brand} 4x`} alt="" className="brand-logo" />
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
