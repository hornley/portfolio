import * as THREE from 'three';
import { PROJECTS } from '../data/portfolio';
import type { ProjectItem } from '../types/portfolio';

export interface ProjectSpreadTextures {
  left: THREE.CanvasTexture;
  right: THREE.CanvasTexture;
  dispose: () => void;
}

const PAGE_W = 1024;
const PAGE_H = 1280;

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  }
  return lines;
}

function drawPaperBase(ctx: CanvasRenderingContext2D, side: 'left' | 'right') {
  ctx.fillStyle = '#fdf6e7';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Warm subtle paper vignette
  const vignette = ctx.createRadialGradient(
    PAGE_W * 0.5,
    PAGE_H * 0.45,
    180,
    PAGE_W * 0.5,
    PAGE_H * 0.5,
    PAGE_H * 0.72,
  );
  vignette.addColorStop(0, 'rgba(255, 252, 244, 0.35)');
  vignette.addColorStop(1, 'rgba(209, 174, 126, 0.22)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Subtle paper fibers
  for (let i = 0; i < 650; i++) {
    const x = (i * 211 + 37) % PAGE_W;
    const y = (i * 353 + 19) % PAGE_H;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(138, 96, 52, 0.03)' : 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(x, y, 5, 3);
  }

  // Spine crease shading
  const spineGrad =
    side === 'left'
      ? ctx.createLinearGradient(PAGE_W - 110, 0, PAGE_W, 0)
      : ctx.createLinearGradient(0, 0, 110, 0);
  if (side === 'left') {
    spineGrad.addColorStop(0, 'rgba(92, 54, 24, 0)');
    spineGrad.addColorStop(0.75, 'rgba(92, 54, 24, 0.08)');
    spineGrad.addColorStop(1, 'rgba(66, 36, 14, 0.28)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(PAGE_W - 110, 0, 110, PAGE_H);
  } else {
    spineGrad.addColorStop(0, 'rgba(66, 36, 14, 0.28)');
    spineGrad.addColorStop(0.25, 'rgba(92, 54, 24, 0.08)');
    spineGrad.addColorStop(1, 'rgba(92, 54, 24, 0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(0, 0, 110, PAGE_H);
  }

  // Subtle ink border line near outer margins
  ctx.strokeStyle = 'rgba(122, 82, 46, 0.2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, PAGE_W - 68, PAGE_H - 68);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxAspect = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgAspect > boxAspect) {
    sw = img.naturalHeight * boxAspect;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxAspect;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function renderLeftPage(
  canvas: HTMLCanvasElement,
  project: ProjectItem,
  index: number,
  primaryImg: HTMLImageElement | null,
  companionImg: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d')!;
  drawPaperBase(ctx, 'left');

  // Top header row: Category pill + Page counter
  ctx.font = '800 24px "Plus Jakarta Sans", "Manrope", sans-serif';
  const catText = project.category.toUpperCase();
  const catW = ctx.measureText(catText).width + 44;
  roundRectPath(ctx, 72, 68, catW, 48, 24);
  ctx.fillStyle = 'rgba(204, 101, 59, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(169, 76, 39, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#a94c27';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(catText, 94, 93);

  ctx.fillStyle = '#6f5038';
  ctx.font = '700 24px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    `PAGE ${String(index + 1).padStart(2, '0')} / ${String(PROJECTS.length).padStart(2, '0')}`,
    PAGE_W - 86,
    93,
  );
  ctx.textAlign = 'left';

  // Taped photo frame (slightly rotated for authentic sketchbook charm)
  ctx.save();
  ctx.translate(PAGE_W * 0.48, 495);
  ctx.rotate(-0.018);

  const frameW = 840;
  const frameH = 590;
  const fx = -frameW / 2;
  const fy = -frameH / 2;

  // Drop shadow behind taped frame
  ctx.fillStyle = 'rgba(66, 38, 17, 0.18)';
  roundRectPath(ctx, fx + 12, fy + 18, frameW, frameH, 18);
  ctx.fill();

  // White Polaroid/photo mat
  ctx.fillStyle = '#fffdf8';
  roundRectPath(ctx, fx, fy, frameW, frameH, 16);
  ctx.fill();
  ctx.strokeStyle = '#4e321d';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Inner screenshot viewport
  const ix = fx + 24;
  const iy = fy + 24;
  const iw = frameW - 48;
  const ih = frameH - 64;

  ctx.save();
  roundRectPath(ctx, ix, iy, iw, ih, 10);
  ctx.clip();

  if (primaryImg && primaryImg.complete && primaryImg.naturalWidth > 0) {
    ctx.fillStyle = '#1d1c1e';
    ctx.fillRect(ix, iy, iw, ih);
    drawCoverImage(ctx, primaryImg, ix, iy, iw, ih);
  } else {
    const phGrad = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
    phGrad.addColorStop(0, '#2a3342');
    phGrad.addColorStop(1, '#3d4c63');
    ctx.fillStyle = phGrad;
    ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = '#f5d08a';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(project.title, 0, 0);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  // Crisp inner photo outline
  roundRectPath(ctx, ix, iy, iw, ih, 10);
  ctx.strokeStyle = 'rgba(52, 33, 19, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Optional companion inset photo (for dual-screen projects like GestureDeck / Near But Far / DevCompanion)
  if (companionImg && companionImg.complete && companionImg.naturalWidth > 0) {
    ctx.save();
    ctx.translate(fx + frameW - 145, fy + frameH - 175);
    ctx.rotate(0.06);
    const mw = 210;
    const mh = 280;
    ctx.fillStyle = 'rgba(42, 23, 10, 0.25)';
    roundRectPath(ctx, -mw / 2 + 8, -mh / 2 + 10, mw, mh, 14);
    ctx.fill();
    ctx.fillStyle = '#fffdf8';
    roundRectPath(ctx, -mw / 2, -mh / 2, mw, mh, 12);
    ctx.fill();
    ctx.strokeStyle = '#4e321d';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, -mw / 2 + 10, -mh / 2 + 10, mw - 20, mh - 20, 8);
    ctx.clip();
    drawCoverImage(ctx, companionImg, -mw / 2 + 10, -mh / 2 + 10, mw - 20, mh - 20);
    ctx.restore();
    ctx.restore();
  }

  // Click-to-zoom pill inside bottom-left of frame
  roundRectPath(ctx, ix + 16, iy + ih - 54, 240, 40, 20);
  ctx.fillStyle = 'rgba(34, 22, 13, 0.82)';
  ctx.fill();
  ctx.fillStyle = '#fff6e4';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('⤢  Click photo to zoom', ix + 34, iy + ih - 33);

  // Diagonal masking tape strips on top corners
  const drawTape = (tx: number, ty: number, angle: number) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(235, 213, 162, 0.9)';
    ctx.strokeStyle = 'rgba(138, 104, 58, 0.35)';
    ctx.lineWidth = 2;
    ctx.fillRect(-72, -22, 144, 44);
    ctx.strokeRect(-72, -22, 144, 44);
    ctx.restore();
  };
  drawTape(fx + 86, fy + 4, -0.32);
  drawTape(fx + frameW - 86, fy + 4, 0.28);

  ctx.restore();

  // Handwritten visual caption below taped photo
  ctx.fillStyle = '#4c3420';
  ctx.font = '400 35px "Kalam", Georgia, serif';
  ctx.textBaseline = 'top';
  const captionLines = wrapText(ctx, project.caption, PAGE_W - 180, 4);
  captionLines.forEach((line, i) => {
    ctx.fillText(line, 80, 855 + i * 52);
  });

  // Subtle decorative sketchbook pen flourish
  ctx.strokeStyle = 'rgba(169, 76, 39, 0.38)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(80, 1142);
  ctx.quadraticCurveTo(260, 1128, 430, 1144);
  ctx.stroke();

  ctx.fillStyle = '#8b684a';
  ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('STUDIO SKETCHBOOK · HARLEY BUENDIA', 80, 1168);
}

function renderRightPage(canvas: HTMLCanvasElement, project: ProjectItem) {
  const ctx = canvas.getContext('2d')!;
  drawPaperBase(ctx, 'right');

  // Subtle ruled notebook lines
  ctx.strokeStyle = 'rgba(166, 134, 98, 0.18)';
  ctx.lineWidth = 2;
  for (let y = 148; y < PAGE_H - 96; y += 52) {
    ctx.beginPath();
    ctx.moveTo(86, y);
    ctx.lineTo(PAGE_W - 72, y);
    ctx.stroke();
  }

  // Top kicker & optional highlight ribbon
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7b583d';
  ctx.font = '800 24px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.fillText('PROJECT DETAILS', 92, 94);

  if (project.highlight) {
    const badge = `★  ${project.highlight}`;
    ctx.font = '800 22px "Plus Jakarta Sans", "Manrope", sans-serif';
    const bw = ctx.measureText(badge).width + 38;
    roundRectPath(ctx, PAGE_W - 76 - bw, 68, bw, 46, 23);
    ctx.fillStyle = '#fbe4a4';
    ctx.fill();
    ctx.strokeStyle = '#9a6818';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#5c3a06';
    ctx.fillText(badge, PAGE_W - 76 - bw + 19, 92);
  }

  // Bold Editorial Project Title
  ctx.fillStyle = '#2e1b0e';
  ctx.font = '700 68px "Fraunces", Georgia, serif';
  ctx.textBaseline = 'top';
  const titleLines = wrapText(ctx, project.title, PAGE_W - 180, 2);
  titleLines.forEach((line, i) => {
    ctx.fillText(line, 92, 146 + i * 76);
  });

  const afterTitleY = 160 + titleLines.length * 76;

  // Description section
  ctx.fillStyle = '#8b5a36';
  ctx.font = '800 22px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.fillText('OVERVIEW', 92, afterTitleY + 14);

  ctx.fillStyle = '#3c2718';
  ctx.font = '500 33px "Plus Jakarta Sans", "Manrope", sans-serif';
  const descLines = wrapText(ctx, project.description, PAGE_W - 178, 7);
  descLines.forEach((line, i) => {
    ctx.fillText(line, 92, afterTitleY + 56 + i * 50);
  });

  // Tech Stack pills
  const techStartY = Math.max(690, afterTitleY + 74 + descLines.length * 50);
  ctx.fillStyle = '#8b5a36';
  ctx.font = '800 22px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.fillText('TECH STACK', 92, techStartY);

  let pillX = 92;
  let pillY = techStartY + 42;
  ctx.font = '700 26px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.textBaseline = 'middle';

  for (const tag of project.techStack) {
    const pw = ctx.measureText(tag).width + 44;
    if (pillX + pw > PAGE_W - 76) {
      pillX = 92;
      pillY += 64;
    }
    roundRectPath(ctx, pillX, pillY, pw, 50, 25);
    ctx.fillStyle = '#efe0c4';
    ctx.fill();
    ctx.strokeStyle = 'rgba(68, 43, 24, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#342113';
    ctx.fillText(tag, pillX + 22, pillY + 26);
    pillX += pw + 16;
  }

  // Interactive Action Buttons (matching 3D click hitboxes on the right page!)
  const btnY = 1004;
  const btnH = 104;
  const btn1X = 92;
  const btn1W = 398;
  const btn2X = 516;
  const btn2W = 414;

  // Primary Button: Try Live Demo or Inspect Preview
  roundRectPath(ctx, btn1X, btnY + 7, btn1W, btnH, 20);
  ctx.fillStyle = '#3b2212';
  ctx.fill();

  roundRectPath(ctx, btn1X, btnY, btn1W, btnH, 20);
  ctx.fillStyle = '#cc653b';
  ctx.fill();
  ctx.strokeStyle = '#3b2212';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#fff9ef';
  ctx.font = '800 28px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    project.demoUrl ? 'TRY LIVE DEMO  ↗' : 'INSPECT PREVIEW  ⤢',
    btn1X + btn1W / 2,
    btnY + btnH / 2 + 1,
  );

  // Secondary Button: View Code or Private Stamp
  if (project.codeUrl) {
    roundRectPath(ctx, btn2X, btnY + 7, btn2W, btnH, 20);
    ctx.fillStyle = '#3b2212';
    ctx.fill();

    roundRectPath(ctx, btn2X, btnY, btn2W, btnH, 20);
    ctx.fillStyle = '#f5e7cc';
    ctx.fill();
    ctx.strokeStyle = '#3b2212';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#342113';
    ctx.fillText('VIEW CODE  ↗', btn2X + btn2W / 2, btnY + btnH / 2 + 1);
  } else {
    roundRectPath(ctx, btn2X, btnY, btn2W, btnH, 20);
    ctx.fillStyle = 'rgba(235, 217, 184, 0.6)';
    ctx.fill();
    ctx.save();
    ctx.setLineDash([12, 8]);
    ctx.strokeStyle = 'rgba(68, 43, 24, 0.55)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#6c4d35';
    ctx.font = '700 26px "Plus Jakarta Sans", "Manrope", sans-serif';
    ctx.fillText('SOURCE / PRIVATE', btn2X + btn2W / 2, btnY + btnH / 2 + 1);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8b684a';
  ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Click buttons on page or use ← / → arrows to flip', 92, 1168);
}

export function createProjectSpreadTextures(
  project: ProjectItem,
  index: number,
  maxAnisotropy = 8,
): ProjectSpreadTextures {
  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = PAGE_W;
  leftCanvas.height = PAGE_H;

  const rightCanvas = document.createElement('canvas');
  rightCanvas.width = PAGE_W;
  rightCanvas.height = PAGE_H;

  renderLeftPage(leftCanvas, project, index, null, null);
  renderRightPage(rightCanvas, project);

  const leftTex = new THREE.CanvasTexture(leftCanvas);
  leftTex.colorSpace = THREE.SRGBColorSpace;
  leftTex.anisotropy = maxAnisotropy;
  leftTex.needsUpdate = true;

  const rightTex = new THREE.CanvasTexture(rightCanvas);
  rightTex.colorSpace = THREE.SRGBColorSpace;
  rightTex.anisotropy = maxAnisotropy;
  rightTex.needsUpdate = true;

  let disposed = false;
  let primaryEl: HTMLImageElement | null = null;
  let companionEl: HTMLImageElement | null = null;
  const imageRequests: HTMLImageElement[] = [];

  const redrawLeft = () => {
    if (disposed) return;
    renderLeftPage(leftCanvas, project, index, primaryEl, companionEl);
    leftTex.needsUpdate = true;
  };

  if (project.images[0]) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      primaryEl = img;
      redrawLeft();
    };
    imageRequests.push(img);
    img.src = project.images[0].previewSrc ?? project.images[0].src;
  }

  if (project.images[1]) {
    const img2 = new Image();
    img2.crossOrigin = 'anonymous';
    img2.onload = () => {
      if (disposed) return;
      companionEl = img2;
      redrawLeft();
    };
    imageRequests.push(img2);
    img2.src = project.images[1].previewSrc ?? project.images[1].src;
  }

  // Re-render once custom webfonts finish loading for crisp Fraunces / Kalam text
  if (document.fonts && document.fonts.ready) {
    void document.fonts.ready.then(() => {
      if (disposed) return;
      renderLeftPage(leftCanvas, project, index, primaryEl, companionEl);
      renderRightPage(rightCanvas, project);
      leftTex.needsUpdate = true;
      rightTex.needsUpdate = true;
    });
  }

  return {
    left: leftTex,
    right: rightTex,
    dispose: () => {
      disposed = true;
      for (const image of imageRequests) {
        image.onload = null;
        image.removeAttribute('src');
      }
      primaryEl = null;
      companionEl = null;
      leftTex.dispose();
      rightTex.dispose();
      leftCanvas.width = leftCanvas.height = 0;
      rightCanvas.width = rightCanvas.height = 0;
    },
  };
}
