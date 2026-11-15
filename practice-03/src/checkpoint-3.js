"use strict";

const demoTasks = [
  { id: 1, title: "Изучить функции", completed: true, priority: "medium" },
  { id: 4, title: "Подготовить модель задач", completed: false, priority: "high" },
  { id: 7, title: "Проверить методы массивов", completed: false, priority: "low" },
  { id: 10, title: "Оформить README", completed: true, priority: "medium" }
];

function isValidId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

function findTaskById(tasks, id) {
  return tasks.find((task) => task.id === id);
}

function setTaskCompleted(tasks, id, completed) {
  if (!isValidId(id)) {
    return {
      ok: false,
      error: "Некорректный идентификатор задачи."
    };
  }

  if (typeof completed !== "boolean") {
    return {
      ok: false,
      error: "Статус должен быть true или false."
    };
  }

  const task = findTaskById(tasks, id);

  if (task === undefined) {
    return {
      ok: false,
      error: `Задача с id ${id} не найдена.`
    };
  }

  const newTasks = tasks.map((item) =>
    item.id === id
      ? { ...item, completed }
      : item
  );

  return {
    ok: true,
    tasks: newTasks
  };
}

const result1 = setTaskCompleted(demoTasks, 4, true);

console.log("Исходная задача id=4:");
console.log(findTaskById(demoTasks, 4));

console.log("Новая задача id=4:");
console.log(findTaskById(result1.tasks, 4));

const result2 = setTaskCompleted(demoTasks, 777, true);

console.log("Результат для id=777:");
console.log(result2);

console.log("Исходный массив после проверок:");
console.log(demoTasks);