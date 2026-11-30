import '@testing-library/jest-dom/vitest';

// O jsdom ainda não implementa a abertura de <dialog>.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  this.open = false;
};
