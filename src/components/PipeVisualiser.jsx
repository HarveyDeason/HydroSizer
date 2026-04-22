import React, { useEffect } from 'react';

const PipeVisualiser = ({ flowrate, diameter, velocity }) => {
  useEffect(() => {
    const c = document.getElementById('pipe-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);
    const pipeH = Math.min(160, Math.max(20, diameter / 3));
    const pipeW = w - 80;
    const cx = w / 2, cy = h / 2;
    const isDark = window.matchMedia('(prefers-color-scheme:dark)').matches;
    const textC = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.4)';
    const borderC = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
    const accentC = '#185FA5';
    const fillC = isDark ? 'rgba(24,95,165,0.15)' : 'rgba(230,241,251,0.8)';

    ctx.fillStyle = fillC;
    ctx.strokeStyle = accentC;
    ctx.lineWidth = 1.5;
    roundRect(ctx, (w - pipeW) / 2, cy - pipeH / 2, pipeW, pipeH, 6);
    ctx.fill();
    ctx.stroke();

    const numArrows = 5;
    const speed = Math.min(velocity / 5, 1);
    const arrowSpacing = pipeW / (numArrows + 1);
    for (let i = 1; i <= numArrows; i++) {
      const ax = (w - pipeW) / 2 + i * arrowSpacing;
      drawArrow(ctx, ax, cy, speed, accentC);
    }

    ctx.fillStyle = textC;
    ctx.font = '11px var(--font-mono, monospace)';
    ctx.textAlign = 'center';
    ctx.fillText('Ø ' + diameter.toFixed(0) + ' mm', w / 2, cy + pipeH / 2 + 22);
    ctx.fillText('v = ' + velocity.toFixed(3) + ' m/s', w / 2, cy - pipeH / 2 - 12);
  }, [diameter, velocity, flowrate]);

  return (
    <canvas id="pipe-canvas" width="400" height="300" style={{ width: '100%', maxWidth: '400px' }}></canvas>
  );
};

function drawArrow(ctx, x, y, speed, color) {
  const len = 14 + speed * 20;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.4 + speed * 0.5;
  ctx.beginPath();
  ctx.moveTo(x - len / 2, y);
  ctx.lineTo(x + len / 2, y);
  ctx.moveTo(x + len / 2 - 6, y - 4);
  ctx.lineTo(x + len / 2, y);
  ctx.lineTo(x + len / 2 - 6, y + 4);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default PipeVisualiser;
