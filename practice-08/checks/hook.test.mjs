import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Небольшой испытательный рендерер хуков: выполняет подлинный исходник
// useTaskData без установки внешних React-зависимостей.
test('useTaskData: начальная загрузка true/0 -> false/N', async () => {
  const code = (await readFile(new URL('../src/hooks/useTaskData.js', import.meta.url), 'utf8'))
    .replace(/^import .*?;\s*$/gm, '')
    .replace('export function useTaskData', 'function useTaskData');
  const slots = [];
  const trace = [];
  let currentIndex = 0;
  let scheduled = false;
  let effectQueue = [];
  let render;
  let mounted = true;
  const dependenciesEqual = (a, b) => !!a && !!b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  function slot(make) { const index = currentIndex++; if (!slots[index]) slots[index] = make(); return slots[index]; }
  function scheduleRender() {
    if (scheduled || !mounted) return;
    scheduled = true;
    queueMicrotask(() => { scheduled = false; render(); });
  }
  function useState(initial) {
    const s = slot(() => ({ value: typeof initial === 'function' ? initial() : initial }));
    return [s.value, value => {
      const next = typeof value === 'function' ? value(s.value) : value;
      if (!Object.is(next, s.value)) { s.value = next; scheduleRender(); }
    }];
  }
  function useRef(value) { return slot(() => ({ current: value })); }
  function useCallback(fn, deps) {
    const s = slot(() => ({ init: false, deps: null, fn: null }));
    if (!s.init || !dependenciesEqual(s.deps, deps)) Object.assign(s, { init: true, deps, fn });
    return s.fn;
  }
  function useEffect(fn, deps) {
    const s = slot(() => ({ init: false, deps: null, cleanup: null }));
    if (!s.init || !dependenciesEqual(s.deps, deps)) {
      s.init = true;
      s.deps = deps;
      effectQueue.push(() => { s.cleanup?.(); s.cleanup = fn() ?? null; });
    }
  }
  const ctx = vm.createContext({ useState, useRef, useCallback, useEffect, AbortController, console });
  vm.runInContext(code + '\nglobalThis.hook = useTaskData;', ctx);
  const api = {
    getTasks: async (_filters, { signal }) => {
      await new Promise(resolve => setTimeout(resolve, 80));
      if (signal.aborted) throw Object.assign(new Error('aborted'), { kind: 'aborted' });
      return { tasks: [{ id: 4 }, { id: 16 }], meta: { total: 2 } };
    },
    getCategories: async () => [{ id: 2, name: 'Проект' }],
  };
  const filters = { q: '', completed: '', priority: '', categoryId: '2' };
  render = () => {
    currentIndex = 0;
    const value = ctx.hook({ api, filters });
    const state = `${value.isLoading} ${value.tasks.length}`;
    if (trace.at(-1) !== state) { trace.push(state); console.log('isLoading, tasks.length:', state); }
    const toRun = effectQueue;
    effectQueue = [];
    for (const effect of toRun) effect();
    return value;
  };
  render();
  await new Promise(resolve => setTimeout(resolve, 150));
  const output = render();
  assert.equal(trace[0], 'true 0');
  assert.ok(trace.includes('false 2'), `trace: ${trace.join(', ')}`);
  assert.equal(output.status, 'ready');
  mounted = false;
});
