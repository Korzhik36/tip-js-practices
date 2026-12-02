# Практическая работа №14 — финальный релиз

**Коржиков Александр Александрович · ЭФБО-05-25 · вариант 6**  
Релиз **1.0.0** · [Репозиторий студента](https://github.com/Korzhik36/tip-js-practices)

## Архитектура

Express API (GET/POST/PATCH/DELETE) → PostgreSQL через `pg.Pool` и параметризованный SQL. В контейнерах API не хранит постоянные данные; БД использует named volume. Код основан на ПР12 и тестах ПР13.

## Быстрый запуск

На компьютере с Docker и Docker Compose:

1. Создать `.env` по образцу `.env.example`, изменить `POSTGRES_PASSWORD=CHANGE_ME` на локальный пароль, а `DATABASE_URL` использовать только при отдельном запуске npm.
2. Выполнить `docker compose up --build -d`.
3. Проверить `docker compose ps`, `http://localhost:5505/health/live`, `http://localhost:5505/health/ready`, `http://localhost:5505/api/tasks`.
4. Выполнить `npm run smoke` на компьютере с Node.js или запросить адреса через браузер.
5. Остановить `docker compose down` (без `-v` — volume сохраняется).

Для локального Node.js (рекомендуется Node 24): `npm install`, затем настроить `DATABASE_URL` в `.env`, `npm run db:prepare`, `npm start`.

## Команды качества

`npm test` — unit и HTTP integration, `npm run quality` — format/lint/markers/coverage; `npm run test:db` — на отдельной учебной базе; `npm run release:files` — проверка документации; `npm run release:check` — общий контроль (нужна БД); `npm run smoke` — проверка развернутого API.

## Переменные окружения

`API_HOST`, `API_PORT`, `DATABASE_URL`, `ENABLE_DEBUG_RESET`, `NODE_ENV`, `LOG_LEVEL`, `RELEASE_VERSION`. Никогда не добавлять рабочий `.env` в Git. `POSTGRES_PASSWORD` используется Docker Compose из локального `.env`.

## Health и логи

- `/health/live`: всегда 200 для живого HTTP-процесса, без обращения к БД.
- `/health/ready`: 200 после успешного `store.ping()`, иначе 503 без утечки деталей.
- `/api/health`: статус, uptime и память; используется также в отчёте КР5.
- Каждому HTTP-запросу присваивается `X-Request-Id`; на выходе создаётся JSON-лог.

## Вариант 6

Во время shutdown включается запрет новых запросов, счётчик ожидает завершения текущих. Действие ограничено таймаутом. `tests/unit/lifecycle.test.js` проверяет этот сценарий и идемпотентность.

## Известные ограничения

Это односерверный учебный выпуск, без TLS, авторизации, облачного Kubernetes и production backup. Контейнерная сборка и GitHub Actions должны быть фактически запущены в вашей среде; здесь проверена структура конфигурации и модульная логика. Версия 1.0.0; релизный git commit и tag создаются при помещении в личный репозиторий после проверки.

## Публикация GitHub Actions

Чтобы GitHub Actions запускался после коммита, перенесите файл из `practice-14/.github/workflows/quality.yml` в `.github/workflows/quality.yml` **корня своего GitHub-репозитория**. GitHub не запускает workflows из вложенных каталогов. До переноса и `push` статус CI нельзя считать проверенным. После установки зависимостей локально можно выполнить `npm run format` перед `npm run quality`, если проверка форматирования обнаружит отличия.
