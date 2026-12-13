class ToastManager {
  constructor() {
    this.container = null;
    this._init();
  }

  _init() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    this.container = container;
  }

  show(message, type = 'info', duration = 2200) {

    if (type !== 'info') {
      const pendingInfo = this.container.querySelectorAll('.toast-info:not(.toast-leaving)');
      pendingInfo.forEach(t => this._dismiss(t));
    }

    const activeToasts = this.container.querySelectorAll('.toast:not(.toast-leaving)');
    if (activeToasts.length >= 1) {
      activeToasts.forEach(t => this._dismiss(t));
    }

    while (this.container.children.length > 2) {
      this.container.removeChild(this.container.firstChild);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconSvg = this._getIcon(type);

    toast.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-content">
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" aria-label="Close">&times;</button>
    `;

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
      this._dismiss(toast);
    });

    this.container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('toast-visible');
    });

    const timeout = setTimeout(() => {
      this._dismiss(toast);
    }, duration);

    toast._timeout = timeout;
  }

  _dismiss(toast) {
    if (!toast || toast.classList.contains('toast-leaving')) return;
    toast.classList.remove('toast-visible');
    toast.classList.add('toast-leaving');
    clearTimeout(toast._timeout);
    setTimeout(() => {
      if (toast.parentElement) {
        toast.parentElement.removeChild(toast);
      }
    }, 250);
  }

  _getIcon(type) {
    switch (type) {
      case 'success':
        return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`;
      case 'warning':
        return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
      case 'error':
        return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
      default:
        return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }
  }

  success(msg) { this.show(msg, 'success'); }
  info(msg) { this.show(msg, 'info'); }
  warning(msg) { this.show(msg, 'warning'); }
  error(msg) { this.show(msg, 'error', 4500); }
}

export const toast = new ToastManager();
