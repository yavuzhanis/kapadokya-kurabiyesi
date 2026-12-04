const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const project = path.join(__dirname, '..');
const code = fs.readFileSync(path.join(project, 'assets/intro.js'), 'utf8');

function fixture({ reduce = false, finePointer = true, readyState = 2 } = {}) {
  const events = object => Object.assign(object, {
    listeners: {},
    addEventListener(name, callback) { (this.listeners[name] ||= []).push(callback); },
    emit(name, event = {}) { this.listeners[name]?.forEach(callback => callback(event)); }
  });
  const css = new Map(), classes = new Set(), frames = [];
  const video = events({
    readyState, duration: 5, currentTime: 0, seeking: false, paused: true,
    autoplay: false, loop: false, controls: false,
    pause() { this.paused = true; },
    play() { throw new Error('The entrance must never start playback'); },
    classList: { add() {}, remove() {} }
  });
  const copy = { hidden: true, inert: true };
  const stage = events({
    offsetHeight: 800,
    querySelector(selector) { return ({ '.intro-video': video, '.intro-copy': copy })[selector]; },
    getBoundingClientRect() { return { left: 0, top: 66, width: 1200, height: 800 }; }
  });
  const runway = {
    offsetHeight: 1600, top: 66,
    querySelector() { return stage; },
    style: { setProperty(key, value) { css.set(key, value); } },
    getBoundingClientRect() { return { top: this.top }; }
  };
  const reduced = events({ matches: reduce }), hover = { matches: finePointer };
  const root = {
    classList: { toggle(name, on) { on ? classes.add(name) : classes.delete(name); } },
    style: { setProperty() {} }
  };
  const document = {
    documentElement: root,
    querySelector(selector) { return selector === '.hero-runway' ? runway : { offsetHeight: 66 }; }
  };
  const window = events({});
  vm.runInNewContext(code, {
    document, window,
    matchMedia: query => query.includes('reduced') ? reduced : hover,
    requestAnimationFrame: callback => frames.push(callback)
  });
  const flush = () => { while (frames.length) frames.shift()(); };
  const scroll = progress => { runway.top = 66 - progress * 800; window.emit('scroll'); flush(); };
  const pointer = (x, y = 600, pointerType = 'mouse') => {
    stage.emit('pointermove', { pointerType, clientX: x, clientY: y, target: { closest() { return null; } } });
    flush();
  };
  flush();
  return { video, copy, css, classes, stage, reduced, window, frames, flush, scroll, pointer };
}

test('initial load holds the first frame without autoplay or a continuing animation loop', () => {
  const f = fixture();
  assert.ok(f.video.paused && !f.video.autoplay && !f.video.loop && !f.video.controls);
  assert.equal(f.video.currentTime, 0);
  assert.equal(f.frames.length, 0);
});

test('scroll directly selects the original video frames and reverse scroll rewinds', () => {
  const f = fixture();
  f.scroll(.39);
  assert.ok(Math.abs(f.video.currentTime - (5 - 1 / 24) / 2) < .001);
  f.scroll(.78);
  assert.ok(Math.abs(f.video.currentTime - (5 - 1 / 24)) < .001);
  f.scroll(0);
  assert.equal(f.video.currentTime, 0);
  assert.equal(f.video.paused, true);
});

test('mouse movement only tilts the intact surface, never seeks or starts the video', () => {
  const f = fixture();
  f.pointer(900);
  assert.notEqual(f.css.get('--intro-tilt-x'), '0deg');
  assert.notEqual(f.css.get('--intro-tilt-y'), '0deg');
  assert.equal(f.video.currentTime, 0);
  assert.equal(f.video.paused, true);
  assert.equal(f.frames.length, 0);
  f.stage.emit('pointerleave');
  assert.equal(f.css.get('--intro-tilt-x'), '0deg');
  assert.equal(f.css.get('--intro-tilt-y'), '0deg');
});

test('scrolling resets the tilt and pointer movement cannot change the break frame', () => {
  const f = fixture();
  f.pointer(900); f.scroll(.39);
  const time = f.video.currentTime;
  f.pointer(300); f.stage.emit('pointerleave'); f.flush();
  assert.equal(f.video.currentTime, time);
  assert.equal(f.css.get('--intro-tilt-x'), '0deg');
  assert.equal(f.css.get('--intro-tilt-y'), '0deg');
});

test('touch and coarse pointers do not tilt or seek; touch devices still use scroll', () => {
  const f = fixture({ finePointer: false });
  f.pointer(900, 600, 'touch');
  assert.equal(f.css.has('--intro-tilt-y'), false);
  assert.equal(f.video.currentTime, 0);
  f.scroll(.39); assert.ok(f.video.currentTime > 2);
});

test('reduced motion keeps the poster frame and suppresses hover tilt', () => {
  const f = fixture({ reduce: true });
  assert.equal(f.classes.has('intro-ready'), false);
  f.pointer(900); f.scroll(.5);
  assert.equal(f.video.currentTime, 0);
  assert.equal(f.css.get('--intro-tilt-y'), '0deg');
});

test('busy and late decoders catch up to the latest requested scroll frame', () => {
  const f = fixture({ readyState: 0 });
  f.scroll(.39); assert.equal(f.video.currentTime, 0);
  f.video.readyState = 2; f.video.emit('loadeddata');
  assert.ok(f.video.currentTime > 2);
  f.video.seeking = true;
  f.scroll(.78); const oldTime = f.video.currentTime;
  f.video.seeking = false; f.video.emit('seeked');
  assert.ok(f.video.currentTime > oldTime);
});

test('the entire break is visible before the next claim appears', () => {
  const f = fixture();
  f.scroll(.8);
  assert.ok(f.video.currentTime > 4.9);
  assert.equal(f.css.get('--intro-media-opacity'), '1');
  assert.equal(f.copy.hidden, true);
  f.scroll(.96); assert.equal(f.copy.hidden, false); assert.equal(f.copy.inert, false);
  f.scroll(.2); assert.equal(f.copy.hidden, true); assert.equal(f.copy.inert, true);
});

test('rounded browser timestamps do not repeatedly seek to the same frame', () => {
  const f = fixture();
  let time = 0, seeks = 0;
  Object.defineProperty(f.video, 'currentTime', {
    get() { return Math.round(time * 10) / 10; },
    set(value) { time = value; seeks++; }
  });
  f.scroll(.2574);
  f.video.emit('seeked'); f.video.emit('seeked');
  assert.equal(seeks, 1);
});

test('both languages use one unsplit video without playback controls or fake fragments', () => {
  for (const filename of ['index.html', 'tr/index.html']) {
    const html = fs.readFileSync(path.join(project, filename), 'utf8');
    const tags = html.match(/<video\b[^>]*>/g) || [];
    assert.equal(tags.length, 1);
    assert.doesNotMatch(tags[0], /\b(?:autoplay|loop|controls)\b/);
    assert.doesNotMatch(html, /intro-fragment|intro-range|intro-scrub/);
  }
  const css = fs.readFileSync(path.join(project, 'assets/site.css'), 'utf8');
  assert.doesNotMatch(css, /intro-fragment|intro-split-|rotateZ\(/);
});
