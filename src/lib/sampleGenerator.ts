/**
 * Programmatic generator for high-quality, authentic medical mock scans (X-Ray, MRI, CT, Ultrasound)
 * rendered directly to canvas and returned as base64 URLs.
 * This guarantees offline capability and avoids CORS issues.
 */

export function generateSampleMedicalScan(type: 'X-Ray' | 'MRI' | 'CT Scan' | 'Ultrasound'): string {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 1. Draw dark background
  ctx.fillStyle = '#0a0d14';
  ctx.fillRect(0, 0, 512, 512);

  // 2. Add some simulated sensor scanning lines/vignette
  const gradient = ctx.createRadialGradient(256, 256, 100, 256, 256, 256);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);

  // 3. Add medical annotation graticules (scale markers, orientation tags)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 1;
  ctx.font = '10px monospace';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';

  // Scale lines on the right side
  ctx.beginPath();
  for (let i = 100; i <= 400; i += 20) {
    ctx.moveTo(490, i);
    ctx.lineTo(i % 100 === 0 ? 475 : 482, i);
    if (i % 100 === 0) {
      ctx.fillText(`${(i - 100) / 20}cm`, 440, i + 3);
    }
  }
  ctx.stroke();

  // Orientation letters
  ctx.fillText('R', 20, 256);
  ctx.fillText('L', 480, 256);
  ctx.fillText('H', 256, 25);
  ctx.fillText('F', 256, 495);

  // Random clinical details at the top/bottom left
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  ctx.fillText(`ID: MED-${Math.floor(100000 + Math.random() * 900000)}`, 20, 40);
  ctx.fillText(`MOD: ${type.toUpperCase()}`, 20, 55);
  ctx.fillText(`ACQ: ${timestamp}`, 20, 70);
  ctx.fillText(`TE: 24.0 ms | TR: 2500.0 ms`, 20, 470);
  ctx.fillText(`W/L: 450 / 80`, 20, 485);

  // Draw actual anatomical drawings based on scan modality
  if (type === 'X-Ray') {
    // CHEST X-RAY: ribs, lungs, heart shadow, clavicles
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(255,255,255,0.1)';

    // Lungs (darker paired shapes)
    ctx.fillStyle = '#0f131a';
    // Left lung
    ctx.beginPath();
    ctx.ellipse(190, 260, 65, 150, -0.05, 0, Math.PI * 2);
    ctx.fill();
    // Right lung
    ctx.beginPath();
    ctx.ellipse(322, 260, 65, 150, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Rib cage overlay (curves of faint white)
    ctx.strokeStyle = 'rgba(220, 225, 235, 0.25)';
    ctx.lineWidth = 6;
    ctx.shadowBlur = 4;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.3)';

    // Spine (central column)
    ctx.fillStyle = 'rgba(220, 225, 235, 0.45)';
    ctx.fillRect(246, 90, 20, 320);

    // Spine segments
    ctx.strokeStyle = '#0a0d14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let s = 100; s < 400; s += 15) {
      ctx.moveTo(246, s);
      ctx.lineTo(266, s);
    }
    ctx.stroke();

    // Curved Rib lines
    ctx.strokeStyle = 'rgba(220, 225, 235, 0.28)';
    ctx.lineWidth = 7;
    for (let r = 130; r < 380; r += 24) {
      const radiusX = 120 + (r - 130) * 0.15;
      const radiusY = 30 + (r - 130) * 0.1;

      // Left rib
      ctx.beginPath();
      ctx.arc(140, r, radiusY, Math.PI * 1.5, Math.PI * 0.2, false);
      ctx.stroke();

      // Right rib
      ctx.beginPath();
      ctx.arc(372, r, radiusY, Math.PI * 1.5, Math.PI * 0.8, true);
      ctx.stroke();
    }

    // Clavicles at top
    ctx.strokeStyle = 'rgba(225, 230, 240, 0.5)';
    ctx.lineWidth = 10;
    // Left clavicle
    ctx.beginPath();
    ctx.moveTo(246, 120);
    ctx.bezierCurveTo(200, 100, 150, 110, 110, 130);
    ctx.stroke();
    // Right clavicle
    ctx.beginPath();
    ctx.moveTo(266, 120);
    ctx.bezierCurveTo(312, 100, 362, 110, 402, 130);
    ctx.stroke();

    // Heart shadow (light overlay)
    ctx.fillStyle = 'rgba(225, 230, 240, 0.35)';
    ctx.beginPath();
    ctx.moveTo(240, 200);
    ctx.bezierCurveTo(240, 200, 180, 280, 230, 330);
    ctx.bezierCurveTo(250, 350, 290, 340, 300, 320);
    ctx.bezierCurveTo(310, 290, 270, 220, 240, 200);
    ctx.closePath();
    ctx.fill();

    // Diaphragm (faint white curve at bottom)
    ctx.fillStyle = 'rgba(215, 220, 230, 0.55)';
    ctx.beginPath();
    ctx.moveTo(90, 410);
    ctx.quadraticCurveTo(180, 350, 250, 380);
    ctx.quadraticCurveTo(320, 350, 422, 410);
    ctx.lineTo(422, 512);
    ctx.lineTo(90, 512);
    ctx.closePath();
    ctx.fill();

    // Add a bit of fine noise
    addNoise(ctx, canvas.width, canvas.height, 0.04);

  } else if (type === 'MRI') {
    // BRAIN SAGITTAL / AXIAL Slice
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.15)';

    // Skull outer ring
    ctx.strokeStyle = 'rgba(230, 235, 245, 0.5)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(256, 260, 160, 0, Math.PI * 2);
    ctx.stroke();

    // Cerebrospinal fluid gap (dark ring inside skull)
    ctx.strokeStyle = '#05070a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 260, 151, 0, Math.PI * 2);
    ctx.stroke();

    // Brain cortical tissue (soft grey fillings with wrinkles)
    ctx.fillStyle = 'rgba(150, 155, 165, 0.5)';
    ctx.beginPath();
    ctx.arc(256, 260, 146, 0, Math.PI * 2);
    ctx.fill();

    // Ventricles (dark fluid spaces in center - butterfly shape)
    ctx.fillStyle = '#06080c';
    ctx.beginPath();
    // Left ventricle wing
    ctx.moveTo(246, 240);
    ctx.bezierCurveTo(210, 210, 210, 290, 246, 275);
    ctx.bezierCurveTo(236, 260, 236, 250, 246, 240);
    // Right ventricle wing
    ctx.moveTo(266, 240);
    ctx.bezierCurveTo(302, 210, 302, 290, 266, 275);
    ctx.bezierCurveTo(276, 260, 276, 250, 266, 240);
    ctx.fill();

    // Brain Sulci (wrinkles - radiating paths)
    ctx.strokeStyle = '#07090f';
    ctx.lineWidth = 3;
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 10) {
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(angle) * 144, 260 + Math.sin(angle) * 144);
      const wrinkleDepth = 30 + Math.random() * 25;
      ctx.lineTo(256 + Math.cos(angle) * (144 - wrinkleDepth), 260 + Math.sin(angle) * (144 - wrinkleDepth));
      ctx.stroke();
    }

    // Cerebellum (mini brain at the bottom-back)
    ctx.fillStyle = 'rgba(120, 125, 135, 0.4)';
    ctx.beginPath();
    ctx.ellipse(256, 375, 55, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cerebellar stripes
    ctx.strokeStyle = '#07090f';
    ctx.lineWidth = 2;
    for (let cy = 355; cy < 395; cy += 6) {
      ctx.beginPath();
      ctx.moveTo(210, cy);
      ctx.lineTo(302, cy);
      ctx.stroke();
    }

    // High quality soft blur/noise for typical MRI thermal scatter
    addNoise(ctx, canvas.width, canvas.height, 0.03);

  } else if (type === 'CT Scan') {
    // CHEST AXIAL CT SCAN: circular rib ring, spinal cord vertebrae, lung voids, vascular branches
    ctx.shadowBlur = 5;
    ctx.shadowColor = 'rgba(255,255,255,0.1)';

    // Scan table line at bottom
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(120, 440);
    ctx.quadraticCurveTo(256, 470, 392, 440);
    ctx.stroke();

    // Fat layer (outer grey oval outline)
    ctx.strokeStyle = 'rgba(100, 105, 115, 0.3)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.ellipse(256, 256, 175, 140, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cortical rib bone fragments (hyperdense bright white ovals)
    ctx.fillStyle = 'rgba(240, 245, 255, 0.85)';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.shadowBlur = 6;

    // Spine bone (vertebra shape at the bottom 6 o'clock position)
    ctx.beginPath();
    ctx.moveTo(256, 340);
    ctx.lineTo(230, 355);
    ctx.lineTo(235, 385);
    ctx.lineTo(277, 385);
    ctx.lineTo(282, 355);
    ctx.closePath();
    ctx.fill();

    // Central spinal canal (dark hole inside vertebra)
    ctx.fillStyle = '#06080b';
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(256, 365, 8, 0, Math.PI * 2);
    ctx.fill();

    // Rib bones around the perimeter
    ctx.fillStyle = 'rgba(240, 245, 255, 0.8)';
    for (let a = -Math.PI * 0.45; a < Math.PI * 1.45; a += Math.PI / 7) {
      if (Math.abs(a - Math.PI / 2) < 0.2) continue; // Skip vertebrae area
      const rx = 256 + Math.cos(a) * 168;
      const ry = 256 + Math.sin(a) * 133;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 12, 5, a + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inside body cavity (soft grey)
    ctx.fillStyle = 'rgba(60, 65, 75, 0.35)';
    ctx.beginPath();
    ctx.ellipse(256, 256, 155, 120, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark Lung lobes (paired voids)
    ctx.fillStyle = '#06080b';
    // Left lung lobe
    ctx.beginPath();
    ctx.ellipse(180, 240, 60, 85, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Right lung lobe
    ctx.beginPath();
    ctx.ellipse(332, 240, 60, 85, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Pulmonary blood vessels branching inside dark lung lobes (light grey lines)
    ctx.strokeStyle = 'rgba(180, 185, 195, 0.4)';
    ctx.lineWidth = 2;
    // Left vessel tree
    ctx.beginPath();
    ctx.moveTo(215, 240);
    ctx.lineTo(170, 230);
    ctx.moveTo(195, 235);
    ctx.lineTo(165, 200);
    ctx.moveTo(180, 232);
    ctx.lineTo(155, 265);
    ctx.stroke();

    // Right vessel tree
    ctx.beginPath();
    ctx.moveTo(297, 240);
    ctx.lineTo(342, 230);
    ctx.moveTo(317, 235);
    ctx.lineTo(347, 200);
    ctx.moveTo(332, 232);
    ctx.lineTo(357, 265);
    ctx.stroke();

    // Heart shadow in the middle-left of mediastinum
    ctx.fillStyle = 'rgba(200, 205, 215, 0.55)';
    ctx.beginPath();
    ctx.arc(270, 230, 38, 0, Math.PI * 2);
    ctx.fill();

    // Noise layer
    addNoise(ctx, canvas.width, canvas.height, 0.05);

  } else {
    // ULTRASOUND (SONOGRAM): Fetus shape inside amniotic cavity, severe speckle noise, sector scanner wedge
    ctx.shadowBlur = 0;

    // Draw the ultrasound active sector (Wedge shape)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(256, 60);
    ctx.arc(256, 60, 420, Math.PI * 0.28, Math.PI * 0.72, false);
    ctx.closePath();
    ctx.clip();

    // Light grey sector sweep background (representing tissue noise and feedback)
    const sweepGrad = ctx.createRadialGradient(256, 60, 50, 256, 60, 450);
    sweepGrad.addColorStop(0, 'rgba(50, 55, 65, 0.6)');
    sweepGrad.addColorStop(0.7, 'rgba(25, 28, 35, 0.4)');
    sweepGrad.addColorStop(1, 'rgba(5, 5, 5, 0.9)');
    ctx.fillStyle = sweepGrad;
    fillActiveSector(ctx);

    // Dark amniotic fluid cavity in center (hypoechoic region)
    ctx.fillStyle = '#05070a';
    ctx.beginPath();
    ctx.ellipse(256, 260, 115, 75, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Curled fetus outline (hyperechoic reflection, fuzzy edges)
    ctx.fillStyle = 'rgba(180, 185, 195, 0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.25)';

    // Fetus head
    ctx.beginPath();
    ctx.arc(210, 250, 26, 0, Math.PI * 2);
    ctx.fill();

    // Fetus body / spine arching back
    ctx.strokeStyle = 'rgba(180, 185, 195, 0.55)';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(210, 270);
    ctx.quadraticCurveTo(256, 310, 310, 260);
    ctx.stroke();

    // Limbs/buds
    ctx.fillStyle = 'rgba(160, 165, 175, 0.4)';
    ctx.beginPath();
    ctx.ellipse(250, 275, 8, 18, -0.4, 0, Math.PI * 2);
    ctx.ellipse(290, 270, 7, 14, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Add severe speckle noise (hallmark of Ultrasound scans)
    ctx.restore();
    addSpeckleNoise(ctx, canvas.width, canvas.height, 0.12);
  }

  return canvas.toDataURL('image/png');
}

/**
 * Custom canvas helper to paint wedge easily
 */
function fillActiveSector(ctx: CanvasRenderingContext2D) {
  ctx.fillRect(0, 0, 512, 512);
}

/**
 * Adds fine thermal scanner noise to canvas
 */
function addNoise(ctx: CanvasRenderingContext2D, width: number, height: number, density: number) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i] === 10 && data[i+1] === 13 && data[i+2] === 20) continue; // skip deep borders if pure dark
    const noise = (Math.random() - 0.5) * 255 * density;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);
}

/**
 * Adds high-frequency speckle noise to simulate acoustic scatter (Ultrasound)
 */
function addSpeckleNoise(ctx: CanvasRenderingContext2D, width: number, height: number, density: number) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    // Generate multiplicative noise (proportional to signal strength)
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (gray < 5) continue; // skip outer pure vacuum borders

    const noise = (Math.random() - 0.5) * density * gray;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);
}
