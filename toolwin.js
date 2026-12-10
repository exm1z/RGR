import { createToolWindow } from './toolwin_impl.js';

export class MyToolWinClass {
  constructor() {
    this.dialog = null;
    this.buttons = [];
    this.fixed = [];
  }

  create(nx, ny, buttonSize, images, hints, fixed = []) {
    if (![nx, ny, buttonSize].every(v => Number.isInteger(v) && v > 0) ||
        images.length !== nx * ny || hints.length !== images.length) {
      throw new Error('Некоректні параметри ToolWin');
    }
    this.destroy();
    this.fixed = fixed;
    const view = createToolWindow(nx, ny, buttonSize, images, hints, index => {
      if (this.fixed[index]) this.select(index);
      this.onButtonClick(index);
    });
    this.dialog = view.dialog;
    this.buttons = view.buttons;
    this.select(-1);
    this.dialog.show();
  }

  select(index) {
    this.buttons.forEach((button, i) => {
      const active = i === index && !!this.fixed[i];
      button.style.background = active ? '#d4e8ff' : 'white';
      button.style.borderColor = active ? '#3682cb' : '#aaa';
      if (this.fixed[i]) button.setAttribute('aria-pressed', String(active));
    });
  }

  close() {
    if (this.dialog?.open) this.dialog.close();
  }

  destroy() {
    this.close();
    this.dialog?.remove();
    this.dialog = null;
    this.buttons = [];
  }

  onButtonClick(index) {}
}