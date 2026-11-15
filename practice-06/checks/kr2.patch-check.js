// Проверка КР2 №5 реальными HTTP-запросами к серверу ПР6.
// Это консольный протокол, а не снимок вкладки Network браузера.
import { createApiClient } from "../src/api-client.js";
import { createTaskApi } from "../src/task-api.js";

const requestLog = [];
const tracedFetch = async (url, options) => {
  const response = await fetch(url, options);
  const path = new URL(url).pathname + new URL(url).search;
  const line = `${options.method} ${path} → ${response.status}`;
  requestLog.push(line);
  console.log(line);
  return response;
};
const client = createApiClient({ baseUrl: "http://127.0.0.1:5505/api", fetchFn: tracedFetch });
const api = createTaskApi(client);
await api.resetDemoData();
const before = await api.getTasks({ completed: false });
console.log("Задача 4 до изменения:", before.tasks.some((task) => task.id === 4));
await api.setTaskCompleted(4, true);
const after = await api.getTasks({ completed: false });
console.log("Задача 4 после изменения:", after.tasks.some((task) => task.id === 4));
console.log("PATCH → GET:", requestLog.slice(-2));
if (after.tasks.some((task) => task.id === 4) ||
    !requestLog.at(-2).includes("PATCH /api/tasks/4 → 200") ||
    !requestLog.at(-1).includes("GET /api/tasks?completed=false → 200")) process.exitCode = 1;
await api.resetDemoData();
