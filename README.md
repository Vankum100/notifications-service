# Notification Preferences Service

Сервис управления предпочтениями уведомлений — единый источник правды о том, какие типы уведомлений и по каким каналам можно отправлять конкретному пользователю.

**Стек:** TypeScript, Node.js, NestJS, PostgreSQL, TypeORM.

---

## Запуск проекта

### Требования

- Node.js 20+
- Docker и Docker Compose (рекомендуется)
- PostgreSQL 16 (при локальном запуске без Docker)

### Вариант 1: Docker Compose (рекомендуется)

Поднимает PostgreSQL и приложение, миграции применяются автоматически:

```bash
cd notification-preferences-service
docker compose up --build
```

- API: **http://localhost:3000**
- PostgreSQL: порт **5432** (логин/пароль: `postgres` / `postgres`, БД: `notification_preferences`)

Проверка:

```bash
curl http://localhost:3000/health
```

### Вариант 2: Локальная разработка

**1. Установить зависимости:**

```bash
cd notification-preferences-service
npm install
```

**2. Настроить окружение:**

```bash
cp .env.example packages/application/.env
```

**3. Запустить PostgreSQL** (если нет локального экземпляра):

```bash
docker compose up postgres -d
```

**4. Собрать пакеты и применить миграции:**

```bash
npm run rebuild --prefix packages/common
npm run rebuild --prefix packages/config
npm run rebuild --prefix packages/interfaces
npm run rebuild --prefix packages/domain
npm run rebuild --prefix packages/database
npm run rebuild --prefix packages/application

npm run migration:run --prefix packages/database
```

**5. Запустить сервис:**

```bash
cd packages/application
npm run start
```

При старте через Docker или с `POSTGRES_MIGRATION_RUN_ON_START=true` миграции выполняются автоматически. В миграции также заложены дефолтные настройки и глобальная политика (`marketing_sms` запрещён в регионе `EU`).

### Примеры API

```bash
# Получить предпочтения пользователя (для нового — дефолты)
curl http://localhost:3000/users/user-1/preferences

# Изменить предпочтения
curl -X POST http://localhost:3000/users/user-1/preferences \
  -H 'Content-Type: application/json' \
  -d '{
    "commandId": "550e8400-e29b-41d4-a716-446655440000",
    "preferences": [
      { "notificationType": "marketing_email", "channel": "email", "enabled": false }
    ],
    "quietHours": {
      "timezone": "Europe/Berlin",
      "startTime": "22:00",
      "endTime": "08:00"
    }
  }'

# Проверить возможность отправки
curl -X POST http://localhost:3000/evaluate \
  -H 'Content-Type: application/json' \
  -d '{
    "userId": "user-1",
    "notificationType": "marketing_sms",
    "channel": "sms",
    "region": "EU",
    "datetime": "2026-05-21T21:30:00Z"
  }'
```

| Метод | Путь | Назначение |
|-------|------|------------|
| `GET` | `/users/:userId/preferences` | Текущие предпочтения |
| `POST` | `/users/:userId/preferences` | Изменение предпочтений и quiet hours |
| `POST` | `/evaluate` | Решение `allow` / `deny` с причиной |
| `GET` | `/health` | Проверка работоспособности |

---

## Запуск тестов

```bash
cd notification-preferences-service
npm install

# Сборка (если ещё не собрано)
npm run rebuild --prefix packages/common
npm run rebuild --prefix packages/config
npm run rebuild --prefix packages/interfaces
npm run rebuild --prefix packages/domain
npm run rebuild --prefix packages/database
npm run rebuild --prefix packages/application

# Юнит-тесты домена
npm run test --prefix packages/domain

# Юнит-тесты application
npm run test --prefix packages/application

# Интеграционные тесты (Testcontainers + PostgreSQL)
npm run test-e2e --prefix packages/application
```

Интеграционные тесты покрывают сценарии из задания:

1. Дефолтные настройки для нового пользователя
2. Изменение настроек пользователем
3. Влияние quiet hours (маркетинг блокируется, транзакционные — нет)
4. Глобальные политики по региону
5. Идемпотентность операций изменения (`commandId`)

---

## Архитектура и основные решения

Проект — Lerna-монорепозиторий с DDD-структурой, аналогичной `loyalty-service`:

```
packages/
├── common/        # Базовые DDD-примитивы (Entity, ValueObject, BaseCommand)
├── interfaces/    # Публичные enum'ы и контракты DTO
├── domain/        # Сущности, value objects, доменный сервис
├── database/      # TypeORM-сущности, миграции, seed-данные
└── application/   # NestJS: CQRS-кейсы, репозитории, REST API
```

### Слои

- **Domain** — `UserPreferencesEntity`, `QuietHoursValueObject`, `NotificationDeliveryPolicyService`. Вся бизнес-логика принятия решений сосредоточена в доменном сервисе.
- **Application** — use cases (`Get`, `Update`, `Evaluate`) через CQRS + `oxide.ts` (`Result`). Репозитории и мапперы живут здесь, а не в domain.
- **Infrastructure** — PostgreSQL через TypeORM, REST-контроллеры, structured logging (Pino).

### Порядок оценки отправки (`POST /evaluate`)

1. Глобальная политика → `deny / blocked_by_global_policy`
2. Пользователь явно отключил канал → `deny / user_preference_disabled`
3. Quiet hours (только для `marketing_*`) → `deny / quiet_hours_active`
4. Пользователь явно включил → `allow`
5. Дефолтная настройка → `allow` или `deny / default_disabled`
6. Fallback → `allow`

Quiet hours учитывают IANA-таймзону и ночные интервалы (например, 22:00–08:00) через **Luxon**.

### Ключевые решения

| Решение | Обоснование |
|---------|-------------|
| Lazy-bootstrap пользователя | При первом `GET` / `POST` / `evaluate` настройки материализуются из seed-дефолтов без отдельного API создания пользователя |
| Идемпотентность через `commandId` | Таблица `preference_commands` с уникальным ключом; повтор той же команды — безопасный no-op |
| Postgres вместо Redis | Достаточно для тестового задания; unique constraint на `command_id` |
| REST вместо gRPC | Проще проверить вручную и в интеграционных тестах |
| Разделение defaults / overrides | `default_preferences` — для всех; `user_channel_preferences` — только явные изменения пользователя |

### Схема БД

| Таблица | Назначение |
|---------|------------|
| `default_preferences` | Дефолты для новых пользователей |
| `user_channel_preferences` | Переопределения пользователя |
| `user_quiet_hours` | Quiet hours по таймзоне |
| `global_policies` | Региональные ограничения |
| `preference_commands` | Идемпотентность изменений |

---

## Что добавил бы для продакшена

- **Аутентификация и авторизация** — JWT/OAuth, проверка что пользователь меняет только свои настройки
- **Admin API** — управление глобальными политиками и дефолтами без правки миграций
- **Кэширование** — read-through cache (Redis) для горячих `GET` и `/evaluate`
- **События** — outbox / Kafka при изменении предпочтений для синхронизации downstream-сервисов
- **Метрики и алерты** — Prometheus-счётчики (`evaluate_decisions_total`, `preference_updates_total`), дашборды, SLO
- **OpenAPI / Swagger** — документация и генерация клиентов
- **Readiness probe** — проверка подключения к PostgreSQL, а не только `/health`
- **Audit log** — история изменений предпочтений (кто, когда, что изменил)
- **Rate limiting** — защита от злоупотреблений на публичных эндпоинтах
- **Валидация таймзон и регионов** — справочники вместо произвольных строк
