# SupportHub

## 1. Підготуйте Appwrite

Потрібні Node.js 24 з npm і запущений Appwrite 2.4.0. Для локального розгортання скористайтеся [інструкцією зі встановлення](https://github.com/appwrite/appwrite/tree/2.4.0#installation).

У консолі Appwrite створіть проєкт, додайте платформу **Web** з іменем хоста `localhost` і дозвольте вхід за електронною поштою та паролем.

У **Databases** створіть базу й таблицю `tickets` з такими стовпцями.

| Поле | Тип | Обов’язкове |
| --- | --- | --- |
| `title` | Varchar (150) | Так |
| `description` | Text | Так |
| `status` | Varchar (20) | Так |
| `userId` | Varchar (36) | Так |
| `attachmentId` | Varchar (36) | Ні |
| `createdAt` | Datetime | Так |

Увімкніть **Row Security** і дайте ролі **Users** дозвіл **Create** на рівні таблиці. Додайте індекси за `userId` і `createdAt`.

У **Storage** створіть контейнер `ticket-attachments`. Увімкніть **File Security**, дайте ролі **Users** дозвіл **Create** на рівні контейнера та встановіть обмеження 5 МБ і розширення `png`, `jpg`, `jpeg`, `pdf`. Права на окремі рядки й файли застосунок задає для власника.

## 2. Запустіть SupportHub

Скопіюйте `.env.example` у `.env` і впишіть адресу Appwrite API та ідентифікатори проєкту, бази, таблиці й контейнера з консолі Appwrite. Для локального сервера типова адреса API — `http://localhost/v1`. У клієнтських змінних Vite використовуйте тільки публічні ідентифікатори ресурсів.

```sh
npm ci
npm run dev
```

Відкрийте [http://localhost:5173](http://localhost:5173) і зареєструйтеся. Щоб перевірити Realtime, відкрийте одне звернення у двох вкладках і змініть його статус.

Команда `npm run build` створює збірку в каталозі `dist`.
