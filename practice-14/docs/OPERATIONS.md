# Эксплуатация релиза 1.0.0

**Запуск:** заполнить локальный `.env`, затем `docker compose up --build -d`. Проверить `docker compose ps` и `curl -i localhost:5505/health/ready`.

**Остановка:** `docker compose down` сохраняет named volume, при SIGTERM API прекращает принимать новые подключения, ждёт активные запросы и закрывает pool.

**Диагностика:** `docker compose logs api --tail=100`; `docker compose logs db --tail=100`; `docker compose ps`; `curl -i localhost:5505/health/live`; `curl -i localhost:5505/health/ready`.

| Симптом | Проверка | Действие |
|---|---|---|
| 503 на readiness | `docker compose ps`, логи db | Проверить параметры БД и её healthcheck |
| 404 от API | URL и метод запроса | Использовать `/api/tasks`, `/health/live` |
| 400 на POST | JSON `Content-Type`, валидация | Исправить поля title, priority, categoryId |
| Контейнер api перезапускается | `docker compose logs api` | Уточнить DATABASE_URL, пароли и доступность БД |
| Порт занят | `docker compose ps` и локальные процессы | Освободить порт 5505 |

**Резервная копия учебной БД:** `docker compose exec -T db pg_dump -U tip_app tip_tasks_test > backup.sql`.

**Внимание: восстановление перезаписывает данные!** Сначала сделайте копию, затем на изолированной учебной базе выполните `cat backup.sql | docker compose exec -T db psql -U tip_app -d tip_tasks_test`.

**Ограничения:** Docker Compose подходит для одной учебной машины, но не заменяет репликацию, TLS, мониторинг и план аварийного восстановления.
