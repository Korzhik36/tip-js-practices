"use strict";

function getProgressSummary(totalTasks, completedTasks) {
  if (
    !Number.isInteger(totalTasks) ||
    !Number.isInteger(completedTasks) ||
    totalTasks < 0 ||
    totalTasks > 1000 ||
    completedTasks < 0 ||
    completedTasks > totalTasks
  ) {
    return "Ошибка: некорректные данные";
  }

  if (totalTasks === 0 && completedTasks === 0) {
    return "Задач пока нет";
  }

  const remainingTasks = totalTasks - completedTasks;
  const progress = (completedTasks / totalTasks) * 100;

  let status;

  if (completedTasks === 0) {
    status = "Не начато";
  } else if (completedTasks === totalTasks) {
    status = "Завершено";
  } else {
    status = "В работе";
  }

  return `Осталось: ${remainingTasks}, прогресс: ${progress.toFixed(1)}%, статус: ${status}`;
}

console.log("Входные данные: (12, 5)");
console.log(getProgressSummary(12, 5));

console.log("Входные данные: (0, 0)");
console.log(getProgressSummary(0, 0));

console.log("Входные данные: (5, 6)");
console.log(getProgressSummary(5, 6));