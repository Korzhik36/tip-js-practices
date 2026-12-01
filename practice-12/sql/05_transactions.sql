-- Проверка отката: выполнение в psql целиком; исходные данные не меняются.
BEGIN;
INSERT INTO public.categories (name) VALUES ('Временная категория');
SELECT c.id,c.name,count(t.id) AS total FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id=c.id GROUP BY c.id,c.name ORDER BY c.id;
ROLLBACK;
-- Следующий INSERT следует выполнить отдельно, ожидается ERROR 23514.
-- INSERT INTO public.tasks(title,priority,category_id) VALUES (' ','high',2);
