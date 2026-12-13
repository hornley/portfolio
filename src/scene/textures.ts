import * as THREE from 'three';

function createCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: { repeatX?: number; repeatY?: number; srgb?: boolean },
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = options?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (options?.repeatX || options?.repeatY) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  }
  texture.needsUpdate = true;
  return texture;
}

export function createWoodFloorTexture(): THREE.CanvasTexture {
  return createCanvasTexture(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#cf8f52';
    ctx.fillRect(0, 0, w, h);

    const plankRows = 12;
    const plankH = h / plankRows;
    const tones = ['#d39356', '#c88649', '#da9b5d', '#c38044', '#cf8d50'];

    for (let r = 0; r < plankRows; r++) {
      const y = r * plankH;
      const offset = (r % 3) * 180 + (r % 2) * 90;
      const splits = [0, (offset + 320) % w, (offset + 680) % w, w].sort((a, b) => a - b);

      for (let i = 0; i < splits.length - 1; i++) {
        const x0 = splits[i];
        const x1 = splits[i + 1];
        ctx.fillStyle = tones[(r * 3 + i) % tones.length];
        ctx.fillRect(x0, y, x1 - x0, plankH);

        // Soft wood grain lines
        ctx.strokeStyle = 'rgba(92, 48, 18, 0.14)';
        ctx.lineWidth = 1.5;
        for (let g = 0; g < 6; g++) {
          const gy = y + 10 + g * ((plankH - 18) / 5);
          ctx.beginPath();
          ctx.moveTo(x0, gy);
          ctx.bezierCurveTo(
            x0 + (x1 - x0) * 0.33,
            gy + Math.sin(r + g) * 4,
            x0 + (x1 - x0) * 0.66,
            gy - Math.cos(r + g) * 4,
            x1,
            gy,
          );
          ctx.stroke();
        }

        // Plank end seam
        ctx.strokeStyle = 'rgba(72, 38, 14, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(x0, y + plankH);
        ctx.stroke();
      }

      // Horizontal plank seam
      ctx.strokeStyle = 'rgba(72, 38, 14, 0.46)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Baked ambient occlusion near back wall (top) and right wall (right)
    const topAO = ctx.createLinearGradient(0, 0, 0, h * 0.22);
    topAO.addColorStop(0, 'rgba(65, 34, 14, 0.34)');
    topAO.addColorStop(1, 'rgba(65, 34, 14, 0)');
    ctx.fillStyle = topAO;
    ctx.fillRect(0, 0, w, h * 0.22);

    const rightAO = ctx.createLinearGradient(w, 0, w * 0.78, 0);
    rightAO.addColorStop(0, 'rgba(65, 34, 14, 0.32)');
    rightAO.addColorStop(1, 'rgba(65, 34, 14, 0)');
    ctx.fillStyle = rightAO;
    ctx.fillRect(w * 0.78, 0, w * 0.22, h);

    // Warm sunlit patch near window on right-front floor
    const sunPatch = ctx.createRadialGradient(w * 0.72, h * 0.66, 30, w * 0.72, h * 0.66, w * 0.42);
    sunPatch.addColorStop(0, 'rgba(255, 238, 186, 0.28)');
    sunPatch.addColorStop(1, 'rgba(255, 238, 186, 0)');
    ctx.fillStyle = sunPatch;
    ctx.fillRect(0, 0, w, h);
  });
}

export function createWallTexture(variant: 'back' | 'right'): THREE.CanvasTexture {
  return createCanvasTexture(1024, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (variant === 'back') {
      grad.addColorStop(0, '#f4dfb8');
      grad.addColorStop(0.55, '#eccb9a');
      grad.addColorStop(1, '#e1b884');
    } else {
      grad.addColorStop(0, '#e3ba86');
      grad.addColorStop(0.5, '#f0d4a7');
      grad.addColorStop(1, '#f8e6c4');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm paper/plaster speckles
    for (let i = 0; i < 900; i++) {
      const x = (i * 197) % w;
      const y = (i * 113) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 82, 40, 0.04)' : 'rgba(255, 250, 235, 0.06)';
      ctx.fillRect(x, y, 4, 4);
    }

    // Baked corner AO & baseboard AO
    const bottomAO = ctx.createLinearGradient(0, h, 0, h * 0.78);
    bottomAO.addColorStop(0, 'rgba(92, 54, 24, 0.24)');
    bottomAO.addColorStop(1, 'rgba(92, 54, 24, 0)');
    ctx.fillStyle = bottomAO;
    ctx.fillRect(0, h * 0.78, w, h * 0.22);

    const topAO = ctx.createLinearGradient(0, 0, 0, h * 0.16);
    topAO.addColorStop(0, 'rgba(110, 68, 32, 0.16)');
    topAO.addColorStop(1, 'rgba(110, 68, 32, 0)');
    ctx.fillStyle = topAO;
    ctx.fillRect(0, 0, w, h * 0.16);

    if (variant === 'back') {
      // Right edge is room inner corner
      const cornerAO = ctx.createLinearGradient(w, 0, w * 0.84, 0);
      cornerAO.addColorStop(0, 'rgba(92, 54, 24, 0.24)');
      cornerAO.addColorStop(1, 'rgba(92, 54, 24, 0)');
      ctx.fillStyle = cornerAO;
      ctx.fillRect(w * 0.84, 0, w * 0.16, h);

      // Warm golden lamp + fairy light glow on back wall
      const glow = ctx.createRadialGradient(w * 0.42, h * 0.34, 20, w * 0.42, h * 0.34, w * 0.36);
      glow.addColorStop(0, 'rgba(255, 234, 178, 0.26)');
      glow.addColorStop(1, 'rgba(255, 234, 178, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Left edge is room inner corner
      const cornerAO = ctx.createLinearGradient(0, 0, w * 0.16, 0);
      cornerAO.addColorStop(0, 'rgba(92, 54, 24, 0.24)');
      cornerAO.addColorStop(1, 'rgba(92, 54, 24, 0)');
      ctx.fillStyle = cornerAO;
      ctx.fillRect(0, 0, w * 0.16, h);
    }
  });
}

export function createDeskWoodTexture(): THREE.CanvasTexture {
  return createCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c88446';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      const y = (i / 24) * h;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(90, 44, 14, 0.18)' : 'rgba(255, 214, 160, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + Math.sin(i) * 5, w * 0.7, y - Math.cos(i) * 5, w, y);
      ctx.stroke();
    }
  });
}

export function createCorkTexture(): THREE.CanvasTexture {
  return createCanvasTexture(512, 340, (ctx, w, h) => {
    ctx.fillStyle = '#c58a51';
    ctx.fillRect(0, 0, w, h);
    const specks = ['#a96d38', '#d79e65', '#925c2c', '#dfac74', '#b67942'];
    for (let i = 0; i < 3600; i++) {
      const x = (i * 73 + (i % 13) * 19) % w;
      const y = (i * 137 + (i % 7) * 29) % h;
      const r = 1 + (i % 3);
      ctx.fillStyle = specks[i % specks.length];
      ctx.fillRect(x, y, r + 1, r);
    }
    // Inner frame shadow
    const border = ctx.createLinearGradient(0, 0, 0, 26);
    border.addColorStop(0, 'rgba(68, 36, 12, 0.28)');
    border.addColorStop(1, 'rgba(68, 36, 12, 0)');
    ctx.fillStyle = border;
    ctx.fillRect(0, 0, w, 26);
  });
}

export function createMonitorCodeTexture(variant: 'left' | 'right' | 'laptop'): THREE.CanvasTexture {
  return createCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(0, 0, w, h);

    // Window top bar
    ctx.fillStyle = '#151922';
    ctx.fillRect(0, 0, w, 26);
    ['#ef6b5b', '#f2bd5b', '#68c174'].forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(18 + idx * 14, 13, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    if (variant === 'left') {
      // Sidebar
      ctx.fillStyle = '#191e29';
      ctx.fillRect(0, 26, 86, h - 26);
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i === 2 ? '#36435a' : '#2a3242';
        ctx.fillRect(14, 42 + i * 24, 58, 10);
      }

      // Syntax highlighted code lines
      const colors = ['#7cc4fa', '#f6c177', '#eb6f92', '#9ccfd8', '#c4a7e7', '#e0def4'];
      for (let line = 0; line < 14; line++) {
        const y = 46 + line * 18;
        let x = 104 + ((line % 4 === 1 || line % 4 === 2) ? 20 : 0);
        const tokens = 3 + (line % 4);
        for (let t = 0; t < tokens; t++) {
          const tw = 26 + ((line * 17 + t * 23) % 58);
          ctx.fillStyle = colors[(line + t) % colors.length];
          ctx.fillRect(x, y, tw, 7);
          x += tw + 10;
          if (x > w - 30) break;
        }
      }
    } else if (variant === 'right') {
      // Split terminal + mini dashboard preview
      ctx.fillStyle = '#252d3d';
      ctx.fillRect(16, 40, w - 32, 138);
      // Warm chart bars
      const bars = [48, 76, 62, 98, 84, 110, 92];
      bars.forEach((bh, idx) => {
        ctx.fillStyle = idx === 5 ? '#f5b969' : '#64a6bd';
        ctx.fillRect(36 + idx * 62, 166 - bh, 34, bh);
      });
      // Terminal output below
      ctx.fillStyle = '#151922';
      ctx.fillRect(16, 192, w - 32, 112);
      const termLines = ['#76c893', '#e0def4', '#f6c177', '#7cc4fa', '#9ccfd8'];
      termLines.forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.fillRect(28, 208 + idx * 18, 120 + (idx % 3) * 75, 7);
      });
    } else {
      // Laptop screen: clean warm UI
      ctx.fillStyle = '#242b38';
      ctx.fillRect(18, 42, 190, 250);
      ctx.fillStyle = '#f5d08a';
      ctx.fillRect(34, 62, 110, 14);
      ctx.fillStyle = '#8cb4d6';
      ctx.fillRect(34, 88, 152, 8);
      ctx.fillRect(34, 106, 134, 8);
      ctx.fillStyle = '#d97852';
      ctx.fillRect(34, 132, 82, 24);

      ctx.fillStyle = '#191f2a';
      ctx.fillRect(224, 42, 268, 250);
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#f6c177' : '#8fb7d3';
        ctx.fillRect(242, 60 + i * 21, 90 + ((i * 37) % 130), 8);
      }
    }
  });
}

export function createPlaqueTexture(title: string, subtitle?: string): THREE.CanvasTexture {
  return createCanvasTexture(256, 96, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#f3ca6b');
    grad.addColorStop(0.5, '#ffe39c');
    grad.addColorStop(1, '#c89432');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#5c3b14';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#3a220c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, w / 2, subtitle ? h * 0.4 : h * 0.52);

    if (subtitle) {
      ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(subtitle, w / 2, h * 0.72);
    }
  });
}

export function createJournalPageTexture(side: 'left' | 'right'): THREE.CanvasTexture {
  return createCanvasTexture(512, 640, (ctx, w, h) => {
    ctx.fillStyle = '#fbf4e4';
    ctx.fillRect(0, 0, w, h);

    // Subtle paper grain & crease near spine
    const spineGrad =
      side === 'left'
        ? ctx.createLinearGradient(w - 50, 0, w, 0)
        : ctx.createLinearGradient(0, 0, 50, 0);
    if (side === 'left') {
      spineGrad.addColorStop(0, 'rgba(120, 82, 46, 0)');
      spineGrad.addColorStop(1, 'rgba(90, 55, 28, 0.24)');
      ctx.fillStyle = spineGrad;
      ctx.fillRect(w - 50, 0, 50, h);
    } else {
      spineGrad.addColorStop(0, 'rgba(90, 55, 28, 0.24)');
      spineGrad.addColorStop(1, 'rgba(120, 82, 46, 0)');
      ctx.fillStyle = spineGrad;
      ctx.fillRect(0, 0, 50, h);
    }

    // Ruled notebook lines
    ctx.strokeStyle = 'rgba(166, 134, 98, 0.18)';
    ctx.lineWidth = 1.5;
    for (let y = 76; y < h - 42; y += 28) {
      ctx.beginPath();
      ctx.moveTo(34, y);
      ctx.lineTo(w - 34, y);
      ctx.stroke();
    }

    if (side === 'left') {
      // Taped photo placeholder illustration on 3D book page
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = '#6f4e32';
      ctx.lineWidth = 3;
      ctx.fillRect(46, 68, w - 92, 310);
      ctx.strokeRect(46, 68, w - 92, 310);

      ctx.fillStyle = '#334155';
      ctx.fillRect(62, 86, w - 124, 240);
      ctx.fillStyle = '#f5b969';
      ctx.fillRect(82, 112, 140, 18);
      ctx.fillStyle = '#7cc4fa';
      ctx.fillRect(82, 148, 280, 110);
      ctx.fillStyle = '#d97852';
      ctx.fillRect(82, 274, 120, 22);

      // Masking tape strips
      ctx.fillStyle = 'rgba(232, 211, 162, 0.85)';
      ctx.save();
      ctx.translate(64, 68);
      ctx.rotate(-0.3);
      ctx.fillRect(-26, -12, 64, 22);
      ctx.restore();
      ctx.save();
      ctx.translate(w - 64, 68);
      ctx.rotate(0.28);
      ctx.fillRect(-38, -12, 64, 22);
      ctx.restore();

      // Caption lines
      ctx.fillStyle = '#6a5038';
      ctx.fillRect(54, 418, 280, 10);
      ctx.fillRect(54, 444, 340, 10);
      ctx.fillRect(54, 470, 220, 10);
    } else {
      // Title & description lines on right page
      ctx.fillStyle = '#8b5a34';
      ctx.fillRect(50, 72, 128, 12);
      ctx.fillStyle = '#342316';
      ctx.fillRect(50, 100, 320, 26);

      ctx.fillStyle = '#5c432e';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(50, 160 + i * 28, i === 5 ? 210 : 370, 11);
      }

      // Tech pills
      ['#dce8f5', '#f3e1c8', '#dceee4'].forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.fillRect(50 + idx * 116, 360, 100, 32);
      });

      // Buttons
      ctx.fillStyle = '#c8643c';
      ctx.fillRect(50, 442, 176, 48);
      ctx.fillStyle = '#efe3cf';
      ctx.strokeStyle = '#4c3420';
      ctx.lineWidth = 2.5;
      ctx.fillRect(244, 442, 166, 48);
      ctx.strokeRect(244, 442, 166, 48);
    }
  });
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  return createCanvasTexture(256, 256, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(64, 34, 14, 0.36)');
    grad.addColorStop(0.6, 'rgba(64, 34, 14, 0.14)');
    grad.addColorStop(1, 'rgba(64, 34, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}
