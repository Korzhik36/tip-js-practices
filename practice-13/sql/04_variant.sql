-- Вариант 6. Невыполненные задачи категории «Проект», кроме low.
SELECT t.id, t.title, t.priority, t.completed, c.name AS category_name
FROM public.tasks t JOIN public.categories c ON c.id=t.category_id
WHERE t.completed=false AND c.name='Проект' AND t.priority<>'low'
ORDER BY t.id;
-- Ожидаемые id: 4, 28, 34.
