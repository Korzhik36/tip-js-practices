import { ApiError } from "./api-client.js";

const PRIORITIES = new Set(["low", "medium", "high"]);
const FILTERS = new Set(["completed", "priority", "categoryId", "q"]);
const bad = (message) => new ApiError(message, { kind: "invalid-response" });
const positiveId = (id) => Number.isSafeInteger(id) && id > 0;
const taskOk = (t) => t && typeof t === "object" && positiveId(t.id)
  && typeof t.title === "string" && t.title.trim().length >= 1 && t.title.trim().length <= 100
  && typeof t.completed === "boolean" && PRIORITIES.has(t.priority) && positiveId(t.categoryId);
const categoryOk = (c) => c && typeof c === "object" && positiveId(c.id)
  && typeof c.name === "string" && c.name.trim().length >= 1 && c.name.trim().length <= 100;

function normalizeFilters(filters) {
  if (!filters || typeof filters !== "object" || Array.isArray(filters)) throw new TypeError("Неверные фильтры.");
  const normalized = {};
  for (const [key, value] of Object.entries(filters)) {
    if (!FILTERS.has(key)) throw new TypeError(`Недопустимый фильтр: ${key}`);
    if (key === "completed" && typeof value !== "boolean") throw new TypeError("completed должен быть boolean.");
    if (key === "priority" && !PRIORITIES.has(value)) throw new TypeError("Неверный приоритет.");
    if (key === "categoryId" && !positiveId(value)) throw new TypeError("Неверная категория.");
    if (key === "q" && (typeof value !== "string" || value.trim().length > 100)) throw new TypeError("Неверная поисковая строка.");
    normalized[key] = key === "q" ? value.trim() : value;
  }
  return normalized;
}

export function createTaskApi(client) {
  if (!client || typeof client.requestJson !== "function") throw new TypeError("Требуется HTTP-клиент.");
  async function getTasks(filters = {}, options) {
    const query = normalizeFilters(filters);
    const payload = await client.requestJson("/tasks", { query, ...options });
    if (!payload || !Array.isArray(payload.data) || !payload.meta ||
      !Number.isSafeInteger(payload.meta.total) || payload.meta.total !== payload.data.length ||
      !payload.meta.filters || typeof payload.meta.filters !== "object" ||
      payload.data.some((item) => !taskOk(item)) ||
      new Set(payload.data.map((item) => item.id)).size !== payload.data.length) throw bad("Неверный список задач.");
    return { tasks: payload.data, meta: payload.meta };
  }
  async function getTaskById(id, options) {
    if (!positiveId(id)) throw new TypeError("Неверный id.");
    const payload = await client.requestJson(`/tasks/${id}`, options);
    if (!taskOk(payload?.data)) throw bad("Неверная задача.");
    return payload.data;
  }
  async function getCategories(options) {
    const payload = await client.requestJson("/categories", options);
    if (!Array.isArray(payload?.data) || payload.data.some((c) => !categoryOk(c)) ||
      new Set(payload.data.map((c) => c.id)).size !== payload.data.length ||
      !Number.isSafeInteger(payload.meta?.total) || payload.meta.total !== payload.data.length) throw bad("Неверные категории.");
    return payload.data;
  }
  async function loadInitialData(filters = {}, options) {
    const [result, categories] = await Promise.all([getTasks(filters, options), getCategories(options)]);
    return { ...result, categories };
  }
  return { getTasks, getTaskById, getCategories, loadInitialData };
}
