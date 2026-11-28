export function createDefaultHumanPortrait() {
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 1080;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Portrait canvas unavailable');

  // Deep obsidian studio backdrop behind the subject
  const bg = ctx.createRadialGradient(360, 420, 40, 360, 520, 560);
  bg.addColorStop(0, '#1e1d1b');
  bg.addColorStop(0.55, '#0d0d0f');
  bg.addColorStop(1, '#040405');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle floor shadow under boots
  const floorShadow = ctx.createRadialGradient(360, 968, 10, 360, 968, 145);
  floorShadow.addColorStop(0, 'rgba(0,0,0,0.95)');
  floorShadow.addColorStop(0.6, 'rgba(0,0,0,0.55)');
  floorShadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = floorShadow;
  ctx.beginPath();
  ctx.ellipse(360, 968, 145, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tailored trousers & leather boots
  ctx.fillStyle = '#0c0c0e';
  // Left leg
  ctx.beginPath();
  ctx.moveTo(312, 570);
  ctx.lineTo(354, 570);
  ctx.lineTo(346, 922);
  ctx.lineTo(304, 922);
  ctx.closePath();
  ctx.fill();

  // Right leg
  ctx.beginPath();
  ctx.moveTo(366, 570);
  ctx.lineTo(410, 570);
  ctx.lineTo(418, 922);
  ctx.lineTo(376, 922);
  ctx.closePath();
  ctx.fill();

  // Subtle fabric highlights on trousers
  const legHighlight = ctx.createLinearGradient(304, 580, 418, 580);
  legHighlight.addColorStop(0, 'rgba(255,255,255,0.08)');
  legHighlight.addColorStop(0.3, 'rgba(255,255,255,0.01)');
  legHighlight.addColorStop(0.7, 'rgba(255,255,255,0.01)');
  legHighlight.addColorStop(1, 'rgba(214,199,178,0.12)');
  ctx.fillStyle = legHighlight;
  ctx.fillRect(304, 580, 114, 340);

  // Polished black leather boots
  ctx.fillStyle = '#08080a';
  // Left boot
  ctx.beginPath();
  ctx.moveTo(304, 916);
  ctx.lineTo(346, 916);
  ctx.lineTo(349, 956);
  ctx.quadraticCurveTo(324, 968, 286, 962);
  ctx.quadraticCurveTo(282, 946, 304, 938);
  ctx.closePath();
  ctx.fill();

  // Right boot
  ctx.beginPath();
  ctx.moveTo(376, 916);
  ctx.lineTo(418, 916);
  ctx.lineTo(436, 938);
  ctx.quadraticCurveTo(440, 956, 428, 964);
  ctx.quadraticCurveTo(395, 968, 374, 956);
  ctx.closePath();
  ctx.fill();

  // Boot specular shine
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(294, 948);
  ctx.quadraticCurveTo(316, 942, 336, 946);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(386, 946);
  ctx.quadraticCurveTo(408, 942, 428, 949);
  ctx.stroke();

  // Inner black turtleneck sweater
  const torsoGrad = ctx.createLinearGradient(310, 290, 410, 560);
  torsoGrad.addColorStop(0, '#18181b');
  torsoGrad.addColorStop(0.5, '#0f0f12');
  torsoGrad.addColorStop(1, '#08080a');
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(315, 315);
  ctx.lineTo(405, 315);
  ctx.lineTo(414, 580);
  ctx.lineTo(306, 580);
  ctx.closePath();
  ctx.fill();

  // Turtleneck collar
  ctx.fillStyle = '#141417';
  ctx.beginPath();
  ctx.roundRect(334, 276, 52, 44, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Long tailored black wool overcoat (left & right panels + sleeves)
  const coatGrad = ctx.createLinearGradient(230, 310, 490, 840);
  coatGrad.addColorStop(0, '#232327');
  coatGrad.addColorStop(0.25, '#131316');
  coatGrad.addColorStop(0.75, '#0d0d10');
  coatGrad.addColorStop(1, '#1c1b19');
  ctx.fillStyle = coatGrad;

  // Left coat panel & sleeve
  ctx.beginPath();
  ctx.moveTo(334, 304);
  ctx.quadraticCurveTo(272, 318, 252, 355);
  ctx.lineTo(234, 565);
  ctx.quadraticCurveTo(236, 588, 256, 586);
  ctx.lineTo(274, 435);
  ctx.lineTo(264, 835);
  ctx.lineTo(334, 835);
  ctx.lineTo(340, 345);
  ctx.closePath();
  ctx.fill();

  // Right coat panel & sleeve
  ctx.beginPath();
  ctx.moveTo(386, 304);
  ctx.quadraticCurveTo(448, 318, 468, 355);
  ctx.lineTo(486, 565);
  ctx.quadraticCurveTo(484, 588, 464, 586);
  ctx.lineTo(446, 435);
  ctx.lineTo(456, 835);
  ctx.lineTo(386, 835);
  ctx.lineTo(380, 345);
  ctx.closePath();
  ctx.fill();

  // Coat lapels & rim lighting
  ctx.strokeStyle = 'rgba(214, 199, 178, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(334, 306);
  ctx.lineTo(318, 392);
  ctx.lineTo(338, 470);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(386, 306);
  ctx.lineTo(402, 392);
  ctx.lineTo(382, 470);
  ctx.stroke();

  // Outer shoulder & sleeve rim-light from top gallery spotlight
  ctx.strokeStyle = 'rgba(255, 248, 235, 0.34)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(254, 352);
  ctx.quadraticCurveTo(275, 318, 332, 305);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(388, 305);
  ctx.quadraticCurveTo(445, 318, 466, 352);
  ctx.stroke();

  // Hands emerging slightly from cuffs
  const skinGrad = ctx.createRadialGradient(356, 210, 12, 360, 224, 65);
  skinGrad.addColorStop(0, '#eac0a2');
  skinGrad.addColorStop(0.65, '#c99674');
  skinGrad.addColorStop(1, '#8c5e42');

  ctx.fillStyle = '#b98666';
  ctx.beginPath();
  ctx.ellipse(246, 594, 11, 18, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(474, 594, 11, 18, -0.12, 0, Math.PI * 2);
  ctx.fill();

  // Neck
  ctx.fillStyle = '#b48060';
  ctx.fillRect(343, 254, 34, 30);

  // Realistic human head & jawline
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.moveTo(324, 198);
  ctx.quadraticCurveTo(322, 236, 336, 256);
  ctx.quadraticCurveTo(360, 274, 384, 256);
  ctx.quadraticCurveTo(398, 236, 396, 198);
  ctx.quadraticCurveTo(396, 156, 360, 154);
  ctx.quadraticCurveTo(324, 156, 324, 198);
  ctx.closePath();
  ctx.fill();

  // Subtle light beard / jawline shadow
  const beardGrad = ctx.createLinearGradient(360, 224, 360, 270);
  beardGrad.addColorStop(0, 'rgba(35, 25, 20, 0)');
  beardGrad.addColorStop(1, 'rgba(28, 20, 16, 0.42)');
  ctx.fillStyle = beardGrad;
  ctx.beginPath();
  ctx.moveTo(326, 216);
  ctx.quadraticCurveTo(330, 256, 360, 268);
  ctx.quadraticCurveTo(390, 256, 394, 216);
  ctx.quadraticCurveTo(360, 232, 326, 216);
  ctx.fill();

  // Ears
  ctx.fillStyle = '#b88363';
  ctx.beginPath();
  ctx.ellipse(321, 208, 5, 13, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(399, 208, 5, 13, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Textured dark styled hair
  const hairGrad = ctx.createLinearGradient(360, 136, 360, 195);
  hairGrad.addColorStop(0, '#2a2420');
  hairGrad.addColorStop(0.5, '#171412');
  hairGrad.addColorStop(1, '#0d0b0a');
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.moveTo(321, 198);
  ctx.quadraticCurveTo(316, 152, 342, 141);
  ctx.quadraticCurveTo(366, 132, 392, 146);
  ctx.quadraticCurveTo(404, 164, 399, 198);
  ctx.quadraticCurveTo(394, 174, 382, 169);
  ctx.quadraticCurveTo(358, 164, 336, 171);
  ctx.quadraticCurveTo(325, 176, 321, 198);
  ctx.closePath();
  ctx.fill();

  // Top hair spotlight highlight
  ctx.strokeStyle = 'rgba(255, 245, 230, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(338, 144);
  ctx.quadraticCurveTo(364, 136, 388, 148);
  ctx.stroke();

  // Eyebrows
  ctx.strokeStyle = '#1f1916';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(334, 194);
  ctx.quadraticCurveTo(344, 190, 353, 193);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(367, 193);
  ctx.quadraticCurveTo(376, 190, 386, 194);
  ctx.stroke();

  // Eyes (sclera, iris, pupil, catchlight)
  // Left eye
  ctx.fillStyle = '#efeae4';
  ctx.beginPath();
  ctx.ellipse(344, 203, 7.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b2d23';
  ctx.beginPath();
  ctx.arc(344, 203, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090909';
  ctx.beginPath();
  ctx.arc(344, 203, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(345.2, 201.8, 1, 0, Math.PI * 2);
  ctx.fill();

  // Right eye
  ctx.fillStyle = '#efeae4';
  ctx.beginPath();
  ctx.ellipse(376, 203, 7.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b2d23';
  ctx.beginPath();
  ctx.arc(376, 203, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090909';
  ctx.beginPath();
  ctx.arc(376, 203, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(377.2, 201.8, 1, 0, Math.PI * 2);
  ctx.fill();

  // Nose bridge & tip shadow
  ctx.strokeStyle = 'rgba(120, 76, 52, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(360, 198);
  ctx.lineTo(358, 221);
  ctx.quadraticCurveTo(360, 224, 365, 221);
  ctx.stroke();

  // Subtle confident mouth
  ctx.strokeStyle = '#7e4c3c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(348, 238);
  ctx.quadraticCurveTo(360, 241, 372, 238);
  ctx.stroke();

  return c.toDataURL('image/png');
}

export function buildDepthMapFromImage(img: HTMLImageElement, gridW: number, gridH: number) {
  const off = document.createElement('canvas');
  off.width = gridW;
  off.height = gridH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Depth canvas unavailable');

  // Cover-fit image into grid aspect
  const targetRatio = gridW / gridH;
  const imgRatio = img.width / img.height;
  let sx = 0,
    sy = 0,
    sw = img.width,
    sh = img.height;
  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, gridW, gridH);

  const { data } = ctx.getImageData(0, 0, gridW, gridH);
  const rawDepth = new Float32Array(gridW * gridH);

  // Sample border pixels to estimate background color for automatic foreground separation
  let bgR = 0,
    bgG = 0,
    bgB = 0,
    borderCount = 0;
  for (let x = 0; x < gridW; x++) {
    for (const y of [0, 1, gridH - 1]) {
      const idx = (y * gridW + x) * 4;
      bgR += (data[idx] ?? 0);
      bgG += (data[idx + 1] ?? 0);
      bgB += (data[idx + 2] ?? 0);
      borderCount++;
    }
  }
  bgR /= borderCount;
  bgG /= borderCount;
  bgB /= borderCount;

  for (let y = 0; y < gridH; y++) {
    const ny = y / (gridH - 1); // 0 top -> 1 bottom
    for (let x = 0; x < gridW; x++) {
      const nx = x / (gridW - 1); // 0 left -> 1 right
      const idx = (y * gridW + x) * 4;
      const r = (data[idx] ?? 0);
      const g = (data[idx + 1] ?? 0);
      const b = (data[idx + 2] ?? 0);
      const a = (data[idx + 3] ?? 0) / 255;

      const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const colorDiff =
        Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2) / 441.67;

      // Elliptical portrait/subject prior (head & torso centered, floor closer at bottom)
      const dx = (nx - 0.5) * 2.15;
      const dy = (ny - 0.46) * 1.45;
      const radialSubject = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
      const headBoost = Math.exp(-(((nx - 0.5) / 0.22) ** 2 + ((ny - 0.26) / 0.16) ** 2));

      // Combine subject silhouette contrast, portrait prior, and micro-luminance relief
      let z =
        radialSubject * 0.48 +
        Math.min(1, colorDiff * 1.65) * 0.32 +
        headBoost * 0.22 +
        luma * 0.12;

      if (a < 0.15) z = 0;
      rawDepth[y * gridW + x] = Math.min(1, Math.max(0, z));
    }
  }

  // Two-pass box blur so the 3D mesh bends smoothly like a sculpted surface
  const smooth = new Float32Array(gridW * gridH);
  for (let pass = 0; pass < 2; pass++) {
    const src = pass === 0 ? rawDepth : smooth;
    const dst = pass === 0 ? smooth : rawDepth;
    for (let y = 0; y < gridH; y++) {
      for (let x = 0; x < gridW; x++) {
        let sum = 0,
          cnt = 0;
        for (let ky = -1; ky <= 1; ky++) {
          const yy = y + ky;
          if (yy < 0 || yy >= gridH) continue;
          for (let kx = -1; kx <= 1; kx++) {
            const xx = x + kx;
            if (xx < 0 || xx >= gridW) continue;
            sum += src[yy * gridW + xx] ?? 0;
            cnt++;
          }
        }
        dst[y * gridW + x] = sum / cnt;
      }
    }
  }

  return rawDepth;
}

