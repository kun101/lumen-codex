import React, { useEffect, useRef } from 'react';
import {
  Chart, LineController, LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip,
} from 'chart.js';
import { catalogueDate } from '../lib/catalogueDate.js';

Chart.register(LineController, LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip);

export default function PriceHistory({ history }) {
  const canvas = useRef(null);
  useEffect(() => {
    const chart = new Chart(canvas.current, {
      type: 'line',
      data: {
        labels: history.map((h) => catalogueDate(h.date).format('MMM D')),
        datasets: [{
          data: history.map((h) => h.price),
          borderColor: '#c2502b',
          backgroundColor: 'rgba(194, 80, 43, 0.08)',
          fill: true,
          tension: 0.3,
          pointRadius: 0,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 6, color: '#6f6a63' } },
          y: { ticks: { callback: (v) => `$${v}`, color: '#6f6a63' }, grid: { color: '#ece6dc' } },
        },
      },
    });
    return () => chart.destroy();
  }, [history]);
  return (
    <div className="price-chart" data-testid="price-chart">
      <canvas ref={canvas} aria-label="A4 price over the last six months" role="img" />
    </div>
  );
}
