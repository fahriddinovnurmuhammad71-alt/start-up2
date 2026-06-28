# 🩺 DoktorTop — Телемедицина Узбекистана

**Стек:** Next.js 14 · JavaScript (JSX) · Tailwind CSS · Anthropic Claude API

---

## 🚀 Запуск за 3 шага

### 1. Установить зависимости
```bash
npm install
```

### 2. Настроить API ключ
```bash
cp .env.local.example .env.local
```
Откройте `.env.local` и вставьте ваш ключ:
```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
```
Получить ключ → https://console.anthropic.com

### 3. Запустить
```bash
npm run dev
```
Откройте **http://localhost:3000**

---

## 📁 Структура

```
src/
├── app/
│   ├── page.jsx                # Главная
│   ├── doctors/page.jsx        # Каталог врачей
│   ├── booking/page.jsx        # Онлайн-запись (3 шага)
│   ├── card/page.jsx           # Цифровая карта пациента
│   ├── ai/page.jsx             # ИИ-консультант (Claude)
│   ├── telemedicine/page.jsx   # Телемедицина
│   ├── api/chat/route.js       # API для ИИ-чата
│   └── layout.jsx              # Layout + Navbar
├── components/
│   ├── Navbar.jsx
│   └── DoctorCard.jsx
└── lib/
    ├── data.js                 # Данные врачей и пациентов
    └── utils.js                # Утилиты
```

---

## ✨ Страницы

| Страница | Функции |
|----------|---------|
| **/** | Hero, статистика, функции, топ-врачи |
| **/doctors** | Каталог с фильтрами (специальность, регион, онлайн) |
| **/booking** | 3-шаговая запись: врач → дата/время → подтверждение |
| **/card** | Карта пациента: данные, визиты, документы |
| **/ai** | ИИ-чат с Claude (анализ симптомов) |
| **/telemedicine** | Видеозвонок с врачом |

---

## 🌐 Деплой на Vercel

```bash
npx vercel
```
В настройках добавьте переменную `ANTHROPIC_API_KEY`.

---

## 🛠 Команды

```bash
npm run dev    # Разработка (localhost:3000)
npm run build  # Сборка для продакшна
npm start      # Запуск продакшн-сервера
npm run lint   # Проверка кода
```
