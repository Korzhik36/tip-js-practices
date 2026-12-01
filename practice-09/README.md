# Практическая работа №9
**Коржиков Александр · ЭФБО-05-25 · вариант 6**

## Тема и результат
Собственный HTTP API на Node.js / Express 5. Созданы маршруты состояния сервиса, категорий, списка задач и отдельной задачи. Реализованы серверные фильтры `completed`, `priority`, `categoryId`, `q` и структурированные ошибки.

## Реализация
- `src/validation.js` — разбор query-строки и проверка входных данных.
- `src/task-service.js` — неизменяемая выборка задач, поиск записи и добавление через POST.
- `src/routes.js` — маршруты Express, статус-коды и вызовы сервиса.
- `src/app.js` — Express, JSON, CORS и единая обработка ошибок.
- `src/server.js` — запуск на 127.0.0.1:5505.

**Для КР3 дополнительно** к основной методичке ПР9 реализован POST /api/tasks с валидацией title: пустая строка даёт 400 и JSON.error.details.title. Это расширение сервера чтения по требованию контрольной.

## Запуск
В терминале VS Code в папке `practice-09`:
```bash
npm install
npm start
```
Адрес GET: http://127.0.0.1:5505/api/tasks?completed=true

Проверка ошибки POST в PowerShell:
```powershell
Invoke-RestMethod -Uri http://127.0.0.1:5505/api/tasks -Method Post -ContentType 'application/json' -Body '{"title":" ","priority":"high","categoryId":2}'
```
Ожидается HTTP 400 с описанием errors.title. В качестве независимой проверки без установки npm можно использовать `npm run start:fallback` (написанный на node:http; бизнес-логика общая).

## Проверка
```bash
npm test
```

## Вывод
Получены навыки маршрутизации Express, валидации query/body, JSON-ответов и разделения слоёв HTTP и предметной логики.
