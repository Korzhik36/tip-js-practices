// Проверочные вызовы для КР2, задания 3 и 4. Сервер запускается отдельно: npm start.
import { createApiClient } from "../src/api-client.js";
import { createTaskApi } from "../src/task-api.js";

const client = createApiClient({ baseUrl: "http://127.0.0.1:5505/api", timeoutMs: 2000 });
const api = createTaskApi(client);
const result = await api.getTasks({ completed: false, priority: "high" });
console.log("КР2, задание 3: GET /api/tasks?completed=false&priority=high");
console.log("ids:", result.tasks.map((task) => task.id));
console.log("meta.total:", result.meta.total);
console.log("КР2, задание 4: GET /api/tasks/999");
try {
  await api.getTaskById(999);
} catch (error) {
  console.log("kind:", error.kind);
  console.log("status:", error.status);
}
