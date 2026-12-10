export function createToolWindow(nx, ny, buttonSize, images, hints, onClick) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'ToolWin');
  dialog.style.cssText = `position:fixed; inset:auto; left:24px; top:110px;
    margin:0; padding:0; border:1px solid #888; background:#e3e6ed;
    width:${nx * buttonSize + (nx - 1) * 4 + 12}px;
    height:${ny * buttonSize + (ny - 1) * 4 + 42}px;
    min-width:100px; min-height:70px; max-width:95vw; max-height:95vh;
    resize:both; overflow:auto; z-index:10; box-sizing:content-box;`;

  const header = document.createElement('div');
  header.style.cssText = 'display:flex;align-items:center;justify-content:space-between; background:#cbd8ea;padding:4px 6px;cursor:move;touch-action:none;user-select:none;';
  const title = document.createElement('span');
  title.textContent = 'ToolWin';
  const close = document.createElement('button');
  close.textContent = 'x';
  close.title = 'Закрити';
  close.style.cssText = 'padding:0;width:24px;height:22px;cursor:pointer;';
  close.onclick = () => dialog.close();
  header.append(title, close);

  const grid = document.createElement('div');
  grid.style.cssText = `display:grid;grid-template-columns:repeat(${nx}, ${buttonSize}px);gap:4px;padding:6px;width:max-content;`;
  const buttons = [];

  for (let i = 0; i < images.length; i++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = hints[i];
    button.setAttribute('aria-label', hints[i]);
    button.style.cssText = `width:${buttonSize}px;height:${buttonSize}px;padding:4px;display:grid;place-items:center;border:1px solid #aaa;background:white;cursor:pointer;box-sizing:border-box;`;
    const image = document.createElement('img');
    image.src = images[i];
    image.alt = '';
    image.style.cssText = 'width:100%;height:100%;object-fit:contain;pointer-events:none;';
    button.append(image);
    button.onclick = () => onClick(i);
    buttons.push(button);
    grid.append(button);
  }
  dialog.append(header, grid);
  document.body.append(dialog);

  let drag = null;
  header.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target === close) return;
    const rect = dialog.getBoundingClientRect();
    drag = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    header.setPointerCapture(e.pointerId);
  });
  header.addEventListener('pointermove', e => {
    if (!drag) return;
    dialog.style.left = Math.max(0, Math.min(e.clientX - drag.x, innerWidth - 40)) + 'px';
    dialog.style.top = Math.max(0, Math.min(e.clientY - drag.y, innerHeight - 30)) + 'px';
  });
  header.addEventListener('lostpointercapture', () => { drag = null; });
  return { dialog, buttons };
}