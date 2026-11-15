import { ApiError } from "./api-client.js";
import { validateTaskDraft } from "./form-validation.js";

export function messageForError(error) {
  if (!(error instanceof ApiError)) return "Не удалось выполнить операцию.";
  if (error.kind === "timeout") return "Сервер не ответил вовремя. Попробуйте ещё раз.";
  if (error.kind === "network") return "Нет соединения с учебным API. Проверьте, запущен ли npm start.";
  if (error.kind === "invalid-response") return "Сервер вернул ответ неожиданного формата.";
  if (error.kind === "http" && error.status === 404) return "Запись уже отсутствует на сервере. Обновите список.";
  if (error.kind === "http") return error.message || `Сервер вернул ошибку ${error.status}.`;
  return "Не удалось выполнить операцию.";
}

export function createAppController({ api, view, validateDraft = validateTaskDraft } = {}) {
  const apiMethods = ["loadInitialData", "getTasks", "createTask", "updateTask", "setTaskCompleted", "deleteTask", "resetDemoData"];
  const viewMethods = ["setListState", "setTasks", "setCategories", "setTotal", "setFormTask", "showFormErrors", "setMutationPending", "notify"];
  if (!api || apiMethods.some((name) => typeof api[name] !== "function") ||
    !view || viewMethods.some((name) => typeof view[name] !== "function") ||
    typeof validateDraft !== "function") throw new TypeError("Неверные зависимости контроллера.");

  let tasks = [];
  let categories = [];
  let filters = {};
  let editingId = null;
  let currentController = null;
  let sequence = 0;
  let destroyed = false;
  let mutationPending = false;
  let categoriesLoaded = false;

  async function loadCurrentTasks() {
    if (destroyed) return;
    currentController?.abort();
    const controller = new AbortController();
    currentController = controller;
    const mine = ++sequence;
    view.setListState("loading");
    try {
      const result = categoriesLoaded
        ? await api.getTasks(filters, { signal: controller.signal })
        : await api.loadInitialData(filters, { signal: controller.signal });
      if (mine !== sequence || destroyed || controller.signal.aborted) return;
      if (!categoriesLoaded) {
        categories = result.categories;
        categoriesLoaded = true;
        view.setCategories(categories);
      }
      tasks = result.tasks;
      view.setTasks(tasks, categories);
      view.setTotal(result.meta.total);
      view.setListState(tasks.length ? "ready" : "empty");
    } catch (error) {
      if (mine !== sequence || destroyed || controller.signal.aborted ||
        (error instanceof ApiError && error.kind === "aborted")) return;
      view.setListState("error", messageForError(error));
    }
  }

  async function mutate(action, successMessage, resetForm = false) {
    if (mutationPending || destroyed) return;
    mutationPending = true;
    view.setMutationPending(true);
    try {
      await action();
      if (resetForm) cancelEdit();
      await loadCurrentTasks();
      view.notify(successMessage, "success");
    } catch (error) {
      view.notify(messageForError(error), "error");
    } finally {
      mutationPending = false;
      view.setMutationPending(false);
    }
  }

  function findTask(id) { return tasks.find((task) => task.id === id); }
  function cancelEdit() {
    editingId = null;
    view.setFormTask(null);
    view.showFormErrors({});
  }

  return {
    async start(initialFilters = {}) {
      filters = { ...initialFilters };
      await loadCurrentTasks();
    },
    async applyFilters(nextFilters) {
      filters = { ...nextFilters };
      await loadCurrentTasks();
    },
    refresh: () => loadCurrentTasks(),
    async submit(draft) {
      const validation = validateDraft(draft, categories);
      view.showFormErrors(validation.errors);
      if (!validation.valid) return;
      const editing = editingId;
      await mutate(
        () => editing === null
          ? api.createTask(validation.value)
          : api.updateTask(editing, validation.value),
        editing === null ? "Задача создана." : "Изменения сохранены.",
        true,
      );
    },
    beginEdit(id) {
      const task = findTask(id);
      if (!task) return;
      editingId = id;
      view.showFormErrors({});
      view.setFormTask(task);
    },
    cancelEdit,
    async toggleTask(id) {
      const task = findTask(id);
      if (!task) return;
      await mutate(() => api.setTaskCompleted(id, !task.completed), "Статус задачи изменён.");
    },
    async deleteTask(id) {
      if (!findTask(id)) return;
      await mutate(() => api.deleteTask(id), "Задача удалена.", editingId === id);
    },
    async resetData() {
      await mutate(() => api.resetDemoData(), "Исходные данные восстановлены.", true);
    },
    destroy() {
      destroyed = true;
      sequence += 1;
      currentController?.abort();
    },
  };
}
