(() => {
  const intro = document.getElementById('intro');
  const surprise = document.getElementById('surprise');
  const canvas = document.getElementById('lowpoly');
  const caption = document.getElementById('canvasCaption');
  const replayBtn = document.getElementById('replayBtn');
  const image = new Image();
  image.src = './images/hamsini-garden.jpg';

  if (!canvas || !intro || !surprise) return;
  const ctx = canvas.getContext('2d');
  let animationId = 0;

  function drawArtwork() {
    if (!ctx) return;
    if (!image.complete || !image.naturalWidth) {
      caption.textContent = 'Loading Hamsaaa’s picture…';
      image.onload = () => drawArtwork();
      image.onerror = () => {
        caption.textContent = 'The portrait could not load. Please check images/hamsini-garden.jpg.';
      };
      return;
    }

    cancelAnimationFrame(animationId);
    const width = 520;
    const height = 650;
    const step = 18;
    canvas.width = width;
    canvas.height = height;

    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const sourceWidth = width / scale;
    const sourceHeight = height / scale;
    const sourceX = (image.naturalWidth - sourceWidth) / 2;
    const sourceY = (image.naturalHeight - sourceHeight) / 2;

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = width;
    sampleCanvas.height = height;
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    sampleCtx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);
    const pixels = sampleCtx.getImageData(0, 0, width, height).data;

    const columns = Math.ceil(width / step);
    const rows = Math.ceil(height / step);
    const points = [];
    for (let y = 0; y <= rows; y++) {
      const row = [];
      for (let x = 0; x <= columns; x++) {
        const px = Math.min(width, x * step + (x === 0 || x === columns ? 0 : (Math.random() - .5) * step * .7));
        const py = Math.min(height, y * step + (y === 0 || y === rows ? 0 : (Math.random() - .5) * step * .7));
        row.push([px, py]);
      }
      points.push(row);
    }

    const triangles = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const a = points[y][x];
        const b = points[y][x + 1];
        const c = points[y + 1][x];
        const d = points[y + 1][x + 1];
        if (Math.random() > .5) {
          triangles.push([a, b, d], [a, d, c]);
        } else {
          triangles.push([a, b, c], [b, d, c]);
        }
      }
    }

    function colorAt(x, y) {
      const ix = Math.max(0, Math.min(width - 1, Math.floor(x)));
      const iy = Math.max(0, Math.min(height - 1, Math.floor(y)));
      const i = (iy * width + ix) * 4;
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
      // Cool blue-violet treatment inspired by the reference artwork.
      const nr = Math.min(255, Math.round(r * .78 + 42));
      const ng = Math.min(255, Math.round(g * .78 + 39));
      const nb = Math.min(255, Math.round(b * .92 + 35));
      return `rgb(${nr},${ng},${nb})`;
    }

    ctx.fillStyle = '#eeeaf1';
    ctx.fillRect(0, 0, width, height);
    let index = 0;
    caption.textContent = 'Putting together a little masterpiece…';

    function paintFrame() {
      const stop = Math.min(index + 55, triangles.length);
      for (; index < stop; index++) {
        const triangle = triangles[index];
        const cx = (triangle[0][0] + triangle[1][0] + triangle[2][0]) / 3;
        const cy = (triangle[0][1] + triangle[1][1] + triangle[2][1]) / 3;
        ctx.beginPath();
        ctx.moveTo(triangle[0][0], triangle[0][1]);
        ctx.lineTo(triangle[1][0], triangle[1][1]);
        ctx.lineTo(triangle[2][0], triangle[2][1]);
        ctx.closePath();
        ctx.fillStyle = colorAt(cx, cy);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.22)';
        ctx.lineWidth = .65;
        ctx.stroke();
      }
      if (index < triangles.length) {
        animationId = requestAnimationFrame(paintFrame);
      } else {
        caption.textContent = 'Every little piece makes you, Hamsaaa. ♡';
      }
    }
    paintFrame();
  }

  document.getElementById('openBtn').addEventListener('click', () => {
    intro.style.display = 'none';
    surprise.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(drawArtwork, 250);
  });
  replayBtn.addEventListener('click', drawArtwork);
  image.onload = () => {
    if (!surprise.classList.contains('hidden')) drawArtwork();
  };
  image.onerror = () => {
    caption.textContent = 'Could not load the garden photo for the artwork.';
  };

  document.getElementById('saveMemory').addEventListener('click', () => {
    const value = document.getElementById('memoryAnswer').value.trim();
    const message = document.getElementById('savedMsg');
    if (!value) {
      message.textContent = 'Write a little memory first, Hamsaaa. ♡';
      return;
    }
    try {
      localStorage.setItem('hamsaaa-memory', value);
      message.textContent = 'Your memory is saved on this device. Thank you for sharing it. ❤️';
    } catch (error) {
      message.textContent = 'Thanks for sharing this memory. ❤️';
    }
  });
})();
