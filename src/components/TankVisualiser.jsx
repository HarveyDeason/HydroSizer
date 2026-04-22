import React, { useEffect } from 'react';

const TankVisualiser = ({ data }) => {
  const {
    tankDiameter,
    pumpedOutletDiameter,
    workingVolumeHeight,
    submergence,
    overflowHead,
    freeboard,
    heightToCL,
    totalHeight
  } = data;

  useEffect(() => {
    const c = document.getElementById('tank-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);
    const isDark = window.matchMedia('(prefers-color-scheme:dark)').matches;
    const textC = isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.35)';
    const borderC = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)';
    const accentC = '#185FA5';
    const margin = 60;
    const tH = H - 80;
    const tW = Math.min(W * 0.5, 140);
    const tx = (W - tW) / 2;
    const ty = 40;

    const scale = totalHeight > 0 ? (tH / totalHeight) : 1;
    const fbH = freeboard * scale, subH = submergence * scale, wvhH = workingVolumeHeight * scale, hclH = heightToCL * scale, ovhH = (overflowHead || 0) * scale;

    function band(yOff, bH, fillColor, label, valStr) {
      if (bH < 1) return;
      ctx.fillStyle = fillColor;
      ctx.fillRect(tx, ty + yOff, tW, bH);
      ctx.fillStyle = textC;
      ctx.font = '10px var(--font-mono, monospace)';
      ctx.textAlign = 'right';
      const midY = ty + yOff + bH / 2 + 3.5;
      ctx.fillText(label, tx - 8, midY);
      ctx.textAlign = 'left';
      if (valStr) ctx.fillText(valStr, tx + tW + 8, midY);
    }

    let y = 0;
    band(y, fbH, isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)', 'Freeboard', freeboard.toFixed(2) + 'm');
    y += fbH;
    if (ovhH > 1) {
      band(y, ovhH, isDark ? 'rgba(24,95,165,0.2)' : 'rgba(230,241,251,0.9)', 'OF head', overflowHead.toFixed(3) + 'm');
      y += ovhH;
    }
    band(y, wvhH, isDark ? 'rgba(24,95,165,0.3)' : 'rgba(181,212,244,0.5)', 'Working vol.', workingVolumeHeight.toFixed(2) + 'm');
    y += wvhH;
    band(y, subH, isDark ? 'rgba(24,95,165,0.5)' : 'rgba(24,95,165,0.25)', 'Submergence', submergence.toFixed(3) + 'm');
    y += subH;
    band(y, hclH, isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)', 'H to C/L', heightToCL.toFixed(2) + 'm');

    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx, ty, tW, tH);

    ctx.strokeStyle = accentC;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx - 2, ty);
    ctx.lineTo(tx - 2, ty + tH);
    ctx.stroke();

    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)';
    ctx.font = '500 11px var(--font-mono, monospace)';
    ctx.textAlign = 'center';
    ctx.fillText('Total: ' + totalHeight.toFixed(2) + 'm', W / 2, H - 10);
  }, [data]);

  return (
    <canvas id="tank-canvas" width="360" height="480" style={{ width: '100%', maxWidth: '360px' }}></canvas>
  );
};

export default TankVisualiser;
