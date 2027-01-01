// An animated masthead for the web: a ribbon of glass beads dissolving into pixels.
(() => {
  const canvas = document.querySelector('.art canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const button = document.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const home = document.body.classList.contains('index');
  const pixels = document.body.classList.contains('pixels');
  const { sin, cos, PI } = Math;
  const clamp = n => Math.max(0, Math.min(1, n));
  let width, height, count, amplitude, turns;
  let time = 0, last = 0, frame = 0, visible = true;
  let stopped = reduced.matches;
  let focus = 0, target = 0;

  function ball() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 96;
    const brush = tile.getContext('2d');
    const light = brush.createRadialGradient(35, 18, 1, 48, 47, 46);
    for (const [at, color] of [[0,'#fff'], [.14,'#dcffff'], [.39,'#87dfff'], [.54,'#497ffc'],
      [.6,'#233c9e'], [.7,'#102862'], [.86,'#154ca4'], [.96,'#3cb9ff'], [1,'#c7ffff']]) {
      light.addColorStop(at, color);
    }
    brush.fillStyle = light;
    brush.beginPath();
    brush.arc(48, 48, 45, 0, 2 * PI);
    brush.fill();
    brush.fillStyle = 'white';
    brush.beginPath();
    brush.ellipse(32, 19, 12, 4, -.5, 0, 2 * PI);
    brush.fill();
    return tile;
  }
  const bead = ball();

  // Keep the dust attached to the ribbon as it rolls over itself.
  const dust = Array.from({length: 12000}, () => ({
    x: Math.random(), across: Math.random() * 2 - 1,
    scatter: (Math.random() - .5) * Math.random() ** 3,
    light: Math.random(), speed: Math.random() * .028 + .016
  }));
  const colors = pixels ? ['#9871ff','#eb78ff','#ff609c','#ff775e','#ffcc7b'] :
    ['#48efff','#5288ff','#b580ff','#ff649b','#ffad61'];
  let ink;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(2, devicePixelRatio);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    turns = width < 620 ? 1.2 : 1.84;
    amplitude = height * (!home && width < 620 ? .29 : .44);
    count = Math.min(dust.length, Math.round(width * 9));
    ink = ctx.createLinearGradient(0, 0, width, 0);
    colors.forEach((color, i) => ink.addColorStop(i / (colors.length - 1), color));
    draw();
  }

  function ribbon(x, across) {
    const phase = (x - .5) * turns * PI * 2;
    const wave = .51 * sin(phase + time * .67);
    const twist = .39 * sin(phase * .81 - time * .55 + .38);
    const bow = .22 * cos(phase * 1.25 - time * .82);
    return height * .5 + amplitude * (wave + across * twist + (1 - across * across) * bow);
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = ink;
    const split = home ? .49 + focus * .16 : pixels ? -.2 : 1.2;
    // Soft light behind the sharp strands.
    for (let k = -1; k <= 41; k++) {
      const x = k / 40;
      const y = ribbon(x, .12);
      const r = Math.min(height * .46, width * .16);
      const halo = ctx.createRadialGradient(x * width, y, 0, x * width, y, r);
      halo.addColorStop(0, colors[Math.round(clamp(x) * 4)]);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.globalAlpha = .05;
      ctx.fillRect(x * width - r, y - r, r*2, r*2);
    }
    ctx.fillStyle = ink;
    for (let i = 0; i < count; i++) {
      const dot = dust[i];
      const x = (dot.x + time * dot.speed) % 1;
      const drift = sin(time * 1.3 + i) * .045;
      const y = ribbon(x, dot.across + drift) + dot.scatter * amplitude * 1.35;
      const lit = clamp(.5 + (x - split) * 4);
      const size = (.68 + dot.light ** 4 * 1.78) * (width < 620 ? .79 : 1);
      ctx.globalAlpha = (.12 + .8 * dot.light) * (.31 + .69 * lit) * clamp(1 - Math.abs(y / height - .5) ** 4 * 16);
      ctx.fillRect(x * width, y, size, size);
    }
    // Fine ordered pixel rows on the warm side.
    for (let row = -9; row <= 9; row++) {
      const lane = row / 9;
      const spacing = width < 620 ? 3.5 : 5;
      const offset = (time * 32 + row * .54) % spacing;
      for (let i = offset; i < width; i += spacing) {
        const x = i / width;
        const strength = clamp((x - split) * 6 + .5);
        if (!strength) continue;
        const y = ribbon(x, lane);
        const size = 1.3 + .82 * cos(x * 13 + time + lane);
        ctx.globalAlpha = strength * .95;
        ctx.fillRect(i, y, size, size);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    if (!pixels) {
      const step = Math.min(28, Math.max(10, width * .016), height * .09);
      for (let row = 0; row <= 6; row++) {
        const lane = row / 3 - 1;
        const depth = row / 6;
        const spacing = step * (.66 + depth * .44);
        const offset = (time * 1.86 + depth) % 1;
        for (let i = -(1 - offset) * spacing; i < width + step; i += spacing) {
          const x = i / width;
          const strength = clamp((split - x) * 5 + .55);
          if (!strength) break;
          const size = step * (.26 + depth * .8) * strength * (.86 + .15 * cos(x * 15 - time));
          const y = ribbon(x, lane);
          ctx.globalAlpha = (.35 + .65 * depth) * Math.sqrt(strength);
          ctx.drawImage(bead, i-size/2, y-size/2, size, size);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    const elapsed = Math.min((now - last) * .001, .05);
    last = now;
    time += elapsed;
    focus += (target - focus) * elapsed * 4;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    button.classList.toggle('stopped', stopped);
    const label = stopped ? 'Play animation' : 'Pause animation';
    button.setAttribute('aria-label', label);
    button.title = label;
    if (!stopped && visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  button.hidden = false;
  button.addEventListener('click', () => { stopped = !stopped; sync(); });
  reduced.addEventListener('change', () => { stopped = reduced.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  document.querySelectorAll('.selector a').forEach((a, index) => {
    const enter = () => { target = index ? -1 : 1; };
    const leave = () => { target = 0; };
    a.addEventListener('pointerenter', enter);
    a.addEventListener('focus', enter);
    a.addEventListener('pointerleave', leave);
    a.addEventListener('blur', leave);
  });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  resize();
  sync();
})();
