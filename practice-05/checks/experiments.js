// Исследование параллельного выполнения, тайм-аута, отмены и дополнительных случаев.
import { createApiClient } from "../src/api-client.js";
import { createTaskApi } from "../src/task-api.js";
const client = createApiClient({ baseUrl: "http://127.0.0.1:5505/api", timeoutMs: 2000 });
const api = createTaskApi(client);
const delay = () => client.requestJson("/debug/delay", { query: { ms: 150 } });
for (let i = 1; i <= 3; i++) {
  let started = performance.now();
  await delay(); await delay();
  const sequential = Math.round(performance.now() - started);
  started = performance.now();
  await Promise.all([delay(), delay()]);
  const parallel = Math.round(performance.now() - started);
  console.log(`Замер ${i}: последовательно ${sequential} мс, параллельно ${parallel} мс`);
}
for (const [label, options] of [
  ["фильтр false", { completed: false, priority: "high" }],
  ["поиск с кириллицей", { q: "провер" }],
  ["неверный фильтр", { completed: "no" }],
]) {
  try {
    const result = await api.getTasks(options);
    console.log(`${label}: ids=${result.tasks.map((task) => task.id)}, total=${result.meta.total}`);
  } catch (error) { console.log(`${label}: ${error.name}`); }
}
try { await client.requestJson("/debug/delay", { query: { ms: 150 }, timeoutMs: 20 }); }
catch (error) { console.log("тайм-аут:", error.kind); }
const controller = new AbortController();
const pending = client.requestJson("/debug/delay", { query: { ms: 150 }, signal: controller.signal });
controller.abort();
try { await pending; } catch (error) { console.log("внешняя отмена:", error.kind); }
