// A small playable board: tap a plane, it leaves if the way ahead is clear.
(() => {
  const W = 6, H = 4;
  const colors = ['#e0554c', '#2f92d6', '#dda92f', '#35ad66', '#9166db', '#df74a8'];
  const step = { up: [0, -1, 0], right: [1, 0, 90], down: [0, 1, 180], left: [-1, 0, 270] };
  // Cells run from tail to nose.
  const planes = [
    { c: 0, d: 'right', cells: [[0, 0], [0, 1], [1, 1]] },
    { c: 1, d: 'up', cells: [[3, 3], [3, 2], [3, 1]] },
    { c: 2, d: 'right', cells: [[1, 0], [2, 0], [3, 0]] },
    { c: 3, d: 'up', cells: [[4, 2], [5, 2], [5, 1], [5, 0]] },
    { c: 4, d: 'right', cells: [[0, 3], [1, 3]] },
    { c: 5, d: 'left', cells: [[2, 2], [1, 2]] },
  ];
  const board = document.querySelector('.board'), say = document.querySelector('#say'), again = document.querySelector('#again');
  const t = JSON.parse(board.dataset.text), base = board.dataset.img;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let left;

  function setUp() {
    left = new Set(planes);
    board.innerHTML = '<svg viewBox="0 0 600 400" aria-hidden="true">' + planes.map((p, i) => {
      const d = 'M' + p.cells.map(([x, y]) => `${x * 100 + 50} ${y * 100 + 50}`).join('L');
      const line = (color, width, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
      return `<g class="tail" id="tail${i}">${line('rgb(29 40 52/.45)', 56)}${line(colors[p.c], 46)}${line('#fff', 5, 'stroke-dasharray="20 20" opacity=".9"')}</g>`;
    }).join('') + '</svg>';
    planes.forEach((p, i) => {
      const [x, y] = p.cells.at(-1), b = document.createElement('button');
      b.className = 'plane';
      b.type = 'button';
      b.style.left = x / W * 100 + '%';
      b.style.top = y / H * 100 + '%';
      b.setAttribute('aria-label', `${t.colors[p.c]}, ${t.dirs[p.d]}`);
      b.innerHTML = `<img src="${base}plane_${p.c}.png" alt="" style="rotate:${step[p.d][2]}deg">`;
      b.addEventListener('click', () => tap(p, i, b));
      board.append(b);
    });
    say.textContent = t.start;
    again.hidden = true;
  }

  function blocked(p) {
    const [dx, dy] = step[p.d];
    let [x, y] = p.cells.at(-1);
    for (x += dx, y += dy; x >= 0 && y >= 0 && x < W && y < H; x += dx, y += dy) {
      if ([...left].some(o => o !== p && o.cells.some(c => c[0] === x && c[1] === y))) return true;
    }
    return false;
  }

  function tap(p, i, b) {
    if (!left.has(p)) return;
    const [dx, dy] = step[p.d], cell = b.offsetWidth;
    if (blocked(p)) {
      say.textContent = t.blocked;
      if (!calm.matches) b.animate([{ translate: '0' }, { translate: `${dx * cell * .2}px ${dy * cell * .2}px` }, { translate: '0' }], { duration: 260, easing: 'ease-out' });
      return;
    }
    left.delete(p);
    document.getElementById('tail' + i).classList.add('gone');
    const hadFocus = document.activeElement === b;
    b.disabled = true;
    b.style.zIndex = 2;
    b.animate(calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ translate: '0' }, { translate: `${dx * cell * 14}px ${dy * cell * 14}px` }],
      { duration: calm.matches ? 200 : 1100, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).onfinish = () => b.remove();
    say.textContent = left.size ? t.good : t.won;
    again.hidden = left.size > 0;
    if (hadFocus) (left.size ? board.querySelector('.plane:not(:disabled)') : again).focus({ preventScroll: true });
  }

  again.addEventListener('click', setUp);
  setUp();
})();
