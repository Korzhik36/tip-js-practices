# Практическая работа №12 — Express + PostgreSQL

**Студент:** Коржиков Александр Александрович · **группа:** ЭФБО-05-25 · **вариант:** 6.  
**Стек:** Node.js / Express 5 / PostgreSQL / драйвер pg; React-клиент ПР8 вложен в `client/`.

## Что реализовано

- `src/query-builders.js`: параметризованные SELECT и динамический PATCH; экранирование буквальных `%`, `_`, `\` для `ILIKE` (вариант 6).
- `src/store.js`: `ping`, `listCategories`, `listTasks`, `getTask`, `createTask`, `updateTask`, `deleteTask`, `reset` через один пул.
- `reset()` работает транзакцией `BEGIN / COMMIT / ROLLBACK` на одном client.
- Express-маршруты не содержат SQL; в `src/db.js` создаётся один `pg.Pool`; ошибки базы не раскрывают подробности соединения.
- `client/` — React-клиент, который можно подключить к этому API (`VITE_API_URL=http://127.0.0.1:5505/api`).

## Первый запуск на Windows / VS Code

1. Выполните ПР11 в PostgreSQL (скрипты `sql/01_schema.sql` и `sql/02_seed.sql`) в новой базе `tip_tasks`.
2. `cd practice-12`, `npm install`.
3. Скопируйте `.env.example` в `.env`. Впишите **свой** пароль базы в `DATABASE_URL`; файл `.env` не добавлять в Git.
4. `npm start` — API на `http://127.0.0.1:5505/api/tasks`.
5. Для React: в отдельном терминале `cd client`, `npm install`, `npm run dev`.
6. Для локальной кнопки сброса в `.env` включите `ENABLE_DEBUG_RESET=true` (только учебная БД).

## Проверка и отчёт

- `npm run check:queries` — builder и unit-тесты Store, **без реальной БД**.
- `node examples/debug-query.mjs` — фактический лог запроса для КР4: `completed = $1`, values `[false]`.
- `npm run check:db` — **реальный** интеграционный тест. В PowerShell предварительно задайте `$env:DATABASE_URL='postgresql://...'`, тогда тест действительно создаёт/читает/изменяет/удаляет задачу в PostgreSQL. Без этой переменной тест честно пропускается.
- `npm test` — проверка модулей; `check:db` требует доступной PostgreSQL.

## Вариант 6

Создайте задачу с названием `Сверить %_ готовность`, после чего `GET /api/tasks?q=%25_` должен найти её по буквальным `%_` (символы `%` и `_` не считаются SQL wildcard).

## Вывод

В отличие от ПР10, данные не теряются после остановки Node.js: состояние хранится в БД. HTTP-слой, SQL-строитель и Store разделены для тестируемости и защиты от SQL-инъекций.
