const PRIORITY_LABELS = Object.freeze({ low: "Низкий", medium: "Средний", high: "Высокий" });

function element(tag, className, value) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = String(value);
  return node;
}

export function createTaskElement(task, category) {
  const item = document.createElement("li");
  item.className = `task-card${task.completed ? " is-completed" : ""}`;
  item.dataset.taskId = String(task.id);
  item.append(element("h3", "task-title", task.title));
  const meta = document.createElement("div");
  meta.className = "task-meta";
  meta.append(
    element("span", "task-status", task.completed ? "Выполнена" : "В работе"),
    element("span", "task-priority", `Приоритет: ${PRIORITY_LABELS[task.priority]}`),
    element("span", "task-category", category?.name ?? "Без категории"),
  );
  item.append(meta);
  const actions = document.createElement("div");
  actions.className = "task-actions";
  for (const [action, label] of [
    ["toggle", task.completed ? "Вернуть в работу" : "Выполнить"],
    ["edit", "Изменить"], ["delete", "Удалить"],
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = action;
    button.append(element("span", "action-label", label));
    actions.append(button);
  }
  item.append(actions);
  return item;
}

export function renderTaskList(list, tasks, categories) {
  const byId = new Map(categories.map((c) => [c.id, c]));
  list.replaceChildren(...tasks.map((task) => createTaskElement(task, byId.get(task.categoryId))));
}
