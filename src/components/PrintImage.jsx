import React from 'react';
import { printImage } from '../lib/printImage.js';
import { phonePrintMedia } from '../lib/phonePrintMedia.js';

const phones = import.meta.glob('../phone-prints/*.webp', { eager: true, import: 'default' });

// Keep the full-size source for larger displays and prints without a derivative.
export default function PrintImage({ image, ...props }) {
  const phone = phones[image.replace(/^\/images\/products\/(.+)\.png$/, '../phone-prints/$1.webp')];
  return (
    <picture>
      {phone && <source media={phonePrintMedia} srcSet={phone} />}
      <img {...props} src={printImage(image)} />
    </picture>
  );
}
