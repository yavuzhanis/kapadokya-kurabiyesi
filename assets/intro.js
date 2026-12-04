'use strict';

(() => {
  const root = document.documentElement;
  const runway = document.querySelector('.hero-runway');
  const stage = runway?.querySelector('.intro-curtain');
  const video = stage?.querySelector('.intro-video');
  if (!video) return;

  const copy = stage.querySelector('.intro-copy');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const header = document.querySelector('.header');
  const clamp = value => Math.min(1, Math.max(0, value));
  let scrollProgress = 0;
  let targetProgress = 0;
  let requestedTime = -1;
  let framePending = false;

  // One intact video surface: the source already contains the break and crumbs.
  // Scroll selects its frame. Playback never starts, including on pointer input.
  const seek = () => {
    if (!video.readyState || !Number.isFinite(video.duration) || video.seeking) return;
    const time = targetProgress * Math.max(0, video.duration - 1 / 24);
    if (Math.abs(video.currentTime - time) > 1 / 48 && Math.abs(requestedTime - time) > 1 / 48) {
      requestedTime = time;
      video.currentTime = time;
    }
  };
  video.autoplay = false;
  video.loop = false;
  video.controls = false;
  video.pause();
  video.addEventListener('play', () => video.pause());
  video.addEventListener('loadedmetadata', seek);
  video.addEventListener('loadeddata', () => {
    video.classList.add('is-ready');
    seek();
  });
  video.addEventListener('seeked', seek);
  video.addEventListener('error', () => video.classList.remove('is-ready'));
  if (video.readyState >= 2) video.classList.add('is-ready');

  const resetTilt = () => {
    runway.style.setProperty('--intro-tilt-x', '0deg');
    runway.style.setProperty('--intro-tilt-y', '0deg');
  };
  const draw = () => {
    framePending = false;
    const headerHeight = header?.offsetHeight || 66;
    const distance = Math.max(1, runway.offsetHeight - stage.offsetHeight);
    scrollProgress = reduced.matches ? 0 : clamp(
      (headerHeight - runway.getBoundingClientRect().top) / distance
    );
    targetProgress = clamp(scrollProgress / .78);
    // Keep the entire original break visible before revealing the next message.
    runway.style.setProperty('--intro-title-y', `${-scrollProgress * 24}px`);
    runway.style.setProperty('--intro-title-opacity', `${1 - clamp((scrollProgress - .65) / .25)}`);
    runway.style.setProperty('--intro-media-opacity', `${1 - clamp((scrollProgress - .82) / .12)}`);
    runway.style.setProperty('--intro-hint-opacity', `${1 - clamp(scrollProgress * 4)}`);
    const opacity = clamp((scrollProgress - .9) / .1);
    runway.style.setProperty('--intro-copy-opacity', `${opacity}`);
    runway.style.setProperty('--intro-copy-y', `${(1 - opacity) * 28}px`);
    copy.hidden = opacity <= 0;
    copy.inert = opacity < .5;
    // During the break the video always faces forward, without diagonal pieces.
    if (scrollProgress > 0 || reduced.matches) resetTilt();
    seek();
  };
  const schedule = () => {
    if (!framePending) {
      framePending = true;
      requestAnimationFrame(draw);
    }
  };
  const measure = () => {
    root.style.setProperty('--intro-header-height', `${header?.offsetHeight || 66}px`);
    root.classList.toggle('intro-ready', !reduced.matches);
    schedule();
  };

  // A subtle perspective tilt while intact. Never changes the video's time.
  stage.addEventListener('pointermove', event => {
    if (!hover.matches || reduced.matches || event.pointerType !== 'mouse' || scrollProgress > 0) return;
    if (event.target.closest('a, button, input, label')) return;
    const bounds = stage.getBoundingClientRect();
    const x = clamp((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    const y = clamp((event.clientY - bounds.top) / bounds.height) * 2 - 1;
    runway.style.setProperty('--intro-tilt-x', `${-y * 5}deg`);
    runway.style.setProperty('--intro-tilt-y', `${x * 7}deg`);
  });
  stage.addEventListener('pointerleave', resetTilt);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('pageshow', measure);
  reduced.addEventListener('change', () => {
    resetTilt();
    measure();
  });
  if ('ResizeObserver' in window && header) new ResizeObserver(measure).observe(header);
  document.fonts?.ready.then(measure);
  measure();
})();
