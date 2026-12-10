import { MyToolWinClass } from './toolwin.js';
import { setContext, PointShape, LineShape, RectShape, EllipseShape, CircleLineShape, CubeShape } from './shape.js';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
setContext(ctx);
const shapes = Array(121).fill(null);
const limit = 121;
let count = 0;
let type = 'Крапка';
let start = null;
let preview = null;

const shapeTypes = {
  'Крапка': PointShape,
  'Лінія': LineShape,
  'Прямокутник': RectShape,
  'Еліпс': EllipseShape,
  'Лінія з кружечками': CircleLineShape,
  'Каркас куба': CubeShape
};

function createShape(x1, y1, x2, y2) {
  return new shapeTypes[type](x1, y1, x2, y2);
}

function drawAll() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  for (let i = 0; i < count; i++) shapes[i].Show();
  if (preview) {
    ctx.strokeStyle = 'blue';
    ctx.setLineDash([4, 3]);
    preview.Show(true);
    ctx.setLineDash([]);
  }
  document.getElementById('status').textContent =
    `Обрано: ${type} | Об’єктів: ${count}/${limit}`;
}

function mouse(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * canvas.width / r.width,
    y: (e.clientY - r.top) * canvas.height / r.height
  };
}

const icons = [
  "<circle cx=\"16\" cy=\"16\" r=\"4\" fill=\"currentColor\"/>",
  "<path d=\"M5 26 27 6\"/>",
  "<rect x=\"5\" y=\"8\" width=\"22\" height=\"16\"/>",
  "<ellipse cx=\"16\" cy=\"16\" rx=\"12\" ry=\"8\"/>",
  "<path d=\"M8 24 24 8\"/><ellipse cx=\"8\" cy=\"24\" rx=\"4\" ry=\"4\" fill=\"white\"/><ellipse cx=\"24\" cy=\"8\" rx=\"4\" ry=\"4\" fill=\"white\"/>",
  "<rect x=\"4\" y=\"11\" width=\"17\" height=\"17\"/><rect x=\"11\" y=\"4\" width=\"17\" height=\"17\"/><path d=\"M4 11 11 4 M21 11 28 4 M4 28 11 21 M21 28 28 21\"/>"
];
const images = icons.map(icon => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" stroke="#222" stroke-width="2" fill="none">${icon}</svg>`
));
const hints = Object.keys(shapeTypes);

class EditorToolWin extends MyToolWinClass {
  onButtonClick(index) {
    editor.setShape(hints[index]);
  }
}

const tool = new EditorToolWin();
let layout = [3, 2];

function openTool(nx, ny) {
  layout = [nx, ny];
  tool.create(nx, ny, 44, images, hints, hints.map(() => true));
  tool.select(hints.indexOf(type));
}

class MyEditor {
  constructor() {
    canvas.addEventListener('pointerdown', this.pointerDown.bind(this));
    canvas.addEventListener('pointermove', this.pointerMove.bind(this));
    canvas.addEventListener('pointerup', this.pointerUp.bind(this));
    canvas.addEventListener('pointercancel', this.pointerCancel.bind(this));
    document.querySelectorAll('[data-shape]').forEach(button =>
      button.addEventListener('click', this.selectShape.bind(this)));
    document.getElementById('clear').addEventListener('click', this.clear.bind(this));
    document.getElementById('save').addEventListener('click', this.save.bind(this));
    document.getElementById('about').addEventListener('click', this.about.bind(this));
    document.querySelectorAll('details').forEach(menu =>
      menu.addEventListener('toggle', this.onNotify.bind(this)));
    document.querySelectorAll('[data-shape="Крапка"]').forEach(button =>
      button.classList.add('active'));
    document.getElementById('openTool').onclick = () => openTool(...layout);
    document.getElementById('closeTool').onclick = () => tool.close();
    document.querySelectorAll('[data-layout]').forEach(button => {
      button.onclick = () => openTool(...button.dataset.layout.split(',').map(Number));
    });
    document.querySelectorAll('[data-layout], #openTool, #closeTool').forEach(button => {
      button.addEventListener('click', () => button.closest('details').open = false);
    });
    window.addEventListener('pagehide', () => tool.destroy());
    drawAll();
  }

  pointerDown(e) {
    if (e.button !== 0 || start) return;
    if (count >= limit) {
      alert('Максимум 121 об’єкти!');
      return;
    }
    const p = mouse(e);
    start = p;
    preview = createShape(p.x, p.y, p.x, p.y);
    canvas.setPointerCapture(e.pointerId);
    drawAll();
  }

  pointerMove(e) {
    if (!start) return;
    const p = mouse(e);
    preview = createShape(start.x, start.y, p.x, p.y);
    drawAll();
  }

  pointerUp(e) {
    if (!start) return;
    const p = mouse(e);
    shapes[count++] = createShape(start.x, start.y, p.x, p.y);
    start = null;
    preview = null;
    drawAll();
  }

  pointerCancel() {
    start = null;
    preview = null;
    drawAll();
  }

  selectShape(e) {
    this.setShape(e.currentTarget.dataset.shape);
  }

  setShape(name) {
    type = name;
    tool.select(hints.indexOf(type));
    start = null;
    preview = null;
    document.querySelectorAll('[data-shape]').forEach(button =>
      button.classList.toggle('active', button.dataset.shape === type));
    document.querySelectorAll('details').forEach(menu => menu.open = false);
    drawAll();
  }

  onNotify(e) {
    const menu = e.currentTarget;
    if (menu.open && menu.querySelector('summary').textContent === 'Об’єкти') {
      document.querySelectorAll('.menu [data-shape]').forEach(button =>
        button.classList.toggle('active', button.dataset.shape === type));
    }
  }

  clear() {
    shapes.fill(null);
    count = 0;
    start = null;
    preview = null;
    drawAll();
  }

  save() {
    const link = document.createElement('a');
    link.download = 'RGR.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  about() {
    alert('РГР — модуль ToolWin. Варіант 1.');
  }
}

const editor = new MyEditor();
window.editor = editor;