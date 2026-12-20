import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../public/welcome.js', import.meta.url), 'utf8');
const key = 'yallpass_welcome_acknowledged';

function visit(storage) {
  class Element {
    handlers = {};
    inert = false;
    open = false;
    addEventListener(type, handler) {
      this.handlers[type] = handler;
    }
    focus() {
      document.activeElement = this;
    }
    showModal() {
      this.open = true;
    }
    close() {
      this.open = false;
    }
    querySelector() {
      return heading;
    }
    emit(type, event = {}) {
      this.handlers[type]?.(event);
    }
  }
  const app = new Element(),
    dialog = new Element(),
    button = new Element(),
    heading = new Element();
  app.inert = true;
  const classes = new Set();
  const document = {
    body: new Element(),
    documentElement: { classList: { add: c => classes.add(c), remove: c => classes.delete(c) } },
    getElementById: id => ({ app: app, 'welcome-dialog': dialog, 'welcome-acknowledge': button })[id]
  };
  document.activeElement = document.body;
  runInNewContext(script, { document, localStorage: storage, HTMLElement: Element });
  return { app, dialog, button, heading, document, classes };
}

test('first visit requires explicit acknowledgment and traps keyboard focus', () => {
  const values = new Map();
  const storage = { getItem: k => values.get(k), setItem: (k, v) => values.set(k, v) };
  const page = visit(storage);
  assert.equal(page.dialog.open, true);
  assert.equal(page.app.inert, true);
  assert.equal(page.document.activeElement, page.button);
  assert.equal(values.has(key), false);
  let prevented = 0;
  const preventDefault = () => prevented++;
  page.dialog.emit('cancel', { preventDefault });
  page.dialog.emit('keydown', { key: 'Tab', preventDefault });
  page.dialog.emit('click'); // A backdrop click has no dismissal handler.
  assert.equal(prevented, 2);
  assert.equal(page.dialog.open, true);
  page.button.emit('click');
  assert.equal(values.get(key), 'true');
  assert.equal(page.dialog.open, false);
  assert.equal(page.app.inert, false);
  assert.equal(page.classes.has('welcome-open'), false);
  assert.equal(page.document.activeElement, page.heading);
  // A new page or browser session using the same storage skips the dialog.
  assert.equal(visit(storage).dialog.open, false);
  values.delete(key);
  assert.equal(visit(storage).dialog.open, true);
});

test('blocked storage still allows acknowledgment for the current page', () => {
  const storage = {
    getItem() {
      throw Error('Storage blocked');
    },
    setItem() {
      throw Error('Storage blocked');
    }
  };
  const page = visit(storage);
  assert.equal(page.dialog.open, true);
  page.button.emit('click');
  assert.equal(page.dialog.open, false);
  assert.equal(page.app.inert, false);
  assert.equal(visit(storage).dialog.open, true);
});
