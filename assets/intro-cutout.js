/* Remove only edge-connected white backdrop; keep white sugar inside the cookie. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.IntroCutout = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function alphaMask(pixels, width, height) {
    const size = width * height;
    const background = new Uint8Array(size);
    const visited = new Uint8Array(size);
    const queue = new Int32Array(size);
    for (let i = 0; i < size; i++) {
      const offset = i * 4;
      const r = pixels[offset], g = pixels[offset + 1], b = pixels[offset + 2];
      background[i] = Math.min(r, g, b) >= 242 && Math.max(r, g, b) - Math.min(r, g, b) <= 18;
    }
    let head = 0, tail = 0;
    const visit = index => {
      if (!visited[index] && background[index]) {
        visited[index] = 1;
        queue[tail++] = index;
      }
    };
    for (let x = 0; x < width; x++) { visit(x); visit((height - 1) * width + x); }
    for (let y = 0; y < height; y++) { visit(y * width); visit(y * width + width - 1); }
    while (head < tail) {
      const index = queue[head++], x = index % width;
      if (x > 0) visit(index - 1);
      if (x + 1 < width) visit(index + 1);
      if (index >= width) visit(index - width);
      if (index + width < size) visit(index + width);
    }
    const alpha = new Uint8ClampedArray(size * 4);
    for (let i = 0; i < size; i++) {
      const offset = i * 4;
      alpha[offset] = alpha[offset + 1] = alpha[offset + 2] = 255;
      alpha[offset + 3] = visited[i] ? 0 : 255;
    }
    return alpha;
  }
  return { alphaMask };
});

if (typeof document !== 'undefined') (() => {
  const visual = document.querySelector('.intro-visual');
  const media = document.querySelector('.intro-media');
  const video = visual?.querySelector('.intro-video');
  const poster = visual?.querySelector('.intro-poster');
  if (!video || !poster) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'intro-cutout';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d');
  const maskCanvas = document.createElement('canvas');
  const maskContext = maskCanvas.getContext('2d', { willReadFrequently: true });
  if (!context || !maskContext) return;
  visual.append(canvas);
  let scheduled = false, source = poster, unavailable = false;
  const render = () => {
    scheduled = false;
    const width = source === video ? video.videoWidth : poster.naturalWidth;
    const height = source === video ? video.videoHeight : poster.naturalHeight;
    if (!width || !height || unavailable) return;
    try {
      canvas.width = Math.min(1440, width);
      canvas.height = Math.round(canvas.width * height / width);
      maskCanvas.width = Math.min(480, width);
      maskCanvas.height = Math.round(maskCanvas.width * height / width);
      maskContext.drawImage(source, 0, 0, maskCanvas.width, maskCanvas.height);
      const pixels = maskContext.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
      pixels.data.set(IntroCutout.alphaMask(pixels.data, maskCanvas.width, maskCanvas.height));
      maskContext.putImageData(pixels, 0, 0);
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = 'destination-in';
      context.drawImage(maskCanvas, 0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = 'source-over';
      visual.classList.add('has-cutout');
      media.classList.add('has-cutout');
    } catch {
      // Keep the source video visible if a browser blocks local canvas access.
      unavailable = true;
      canvas.remove();
    }
  };
  const schedule = next => {
    source = next;
    if (!scheduled && !unavailable) {
      scheduled = true;
      requestAnimationFrame(render);
    }
  };
  poster.addEventListener('load', () => { if (video.readyState < 2) schedule(poster); });
  video.addEventListener('loadeddata', () => schedule(video));
  video.addEventListener('seeked', () => schedule(video));
  video.addEventListener('error', () => schedule(poster));
  if (video.readyState >= 2) schedule(video);
  else if (poster.complete && poster.naturalWidth) schedule(poster);
})();
