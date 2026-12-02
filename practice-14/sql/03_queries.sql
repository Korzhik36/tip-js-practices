-- Q1. Все задачи с категориями.
SELECT t.id, t.title, t.completed, t.priority, t.category_id, c.name AS category_name
FROM public.tasks AS t JOIN public.categories AS c ON c.id=t.category_id
ORDER BY t.id;

-- Q2. Невыполненные задачи высокого приоритета в категории 2.
SELECT id, title, completed, priority, category_id
FROM public.tasks
WHERE completed=false AND priority='high' AND category_id=2
ORDER BY id;

-- Q3. Название содержит ПРОВЕР независимо от регистра.
SELECT id, title FROM public.tasks
WHERE title ILIKE '%ПРОВЕР%' ORDER BY id;

-- Q4. Количество задач в каждой категории, включая пустые.
SELECT c.id, c.name, count(t.id) AS total
FROM public.categories c LEFT JOIN public.tasks t ON t.category_id=c.id
GROUP BY c.id,c.name ORDER BY c.id;

-- Q5. Выполненные / невыполненные в каждой категории.
SELECT c.id, c.name,
 count(t.id) FILTER (WHERE t.completed=true) AS completed_total,
 count(t.id) FILTER (WHERE t.completed=false) AS pending_total
FROM public.categories c LEFT JOIN public.tasks t ON t.category_id=c.id
GROUP BY c.id,c.name ORDER BY c.id;

-- Q6. Категории с четырьмя и более задачами.
SELECT c.id,c.name,count(t.id) AS tasks_total
FROM public.categories c JOIN public.tasks t ON t.category_id=c.id
GROUP BY c.id,c.name HAVING count(t.id)>=4 ORDER BY c.id;

-- Q7. Задача 4, названия колонок как в JSON API.
SELECT id,title,completed,priority,category_id AS "categoryId"
FROM public.tasks WHERE id=4;

-- КР4: невыполненные задачи высокого приоритета по дате создания.
-- Дополнительная created_at с DEFAULT используется для хронологической сортировки.
-- При одинаковом времени вторичная сортировка идет по id.
SELECT id, title, completed, priority, category_id
FROM public.tasks
WHERE completed=false AND priority='high'
ORDER BY created_at, id;
