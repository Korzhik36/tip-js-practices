# Практическая работа №11 — схема БД и SQL

**Студент:** Коржиков Александр Александрович · **группа:** ЭФБО-05-25 · **вариант:** 6.  
**Стек:** PostgreSQL 18 / `psql`, чистый SQL без React или API.

## Результат

Созданы DDL-скрипты для таблиц `public.categories` и `public.tasks`, первичные и внешний ключи, ограничения, значение `DEFAULT false`, индекс `tasks_category_id_idx`. Составлены seed 3 категорий и 12 задач, семь запросов Q1–Q7, отдельная выборка для варианта 6 и пример транзакции с ROLLBACK.

## Запуск в pgAdmin

Создайте пустую БД `tip_tasks` и откройте Query Tool. По очереди выполните `sql/01_schema.sql`, `sql/02_seed.sql` и `sql/03_queries.sql`, затем `sql/04_variant.sql`. КР4: результат последнего запроса `03_queries.sql` — невыполненные high, id 4, 13, 34.

## Запуск через psql

```sh
psql -X -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -1 -f sql/01_schema.sql
psql -X -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -1 -f sql/02_seed.sql
psql -X -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -f sql/03_queries.sql
psql -X -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -f sql/04_variant.sql
```

`python checks/sqlite_verify.py` — дополнительная локальная проверка совместимых SELECT на SQLite. **Она не является подтверждением запуска PostgreSQL**. Снимок результата PostgreSQL для КР4 нужно сделать на своём ПК.

## Вариант 6

Невыполненные задачи категории «Проект», кроме low: id **4, 28, 34**. На исходном наборе Q2 возвращает **4, 34**.

## Вывод

Данные вынесены из памяти сервера в связанную реляционную модель. Ограничения NOT NULL, CHECK, PK/FK защищают данные даже при прямых SQL-запросах; подключение сервера выполняется в следующей работе.
