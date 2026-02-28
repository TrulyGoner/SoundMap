# MapGL Integration Guide

## Настройка MapGL JS API

### 1. API Ключ
- Ваш API ключ хранится в файле `.env.local` (он **не будет** загружаться в GitHub благодаря .gitignore)
- Файл `.env.local` содержит переменную: `VITE_MAPGL_API_KEY`

### 2. Установка
MapGL уже добавлен в `package.json`:
```bash
npm install
```

### 3. Использование
Компонент `Map` автоматически загружает MapGL и инициализирует карту с координатами:
- Center: [55.75, 37.6] (Москва)
- Zoom: 13

### 4. Функциональность
- ✅ Клик по карте: добавляет звук в выбранную координату
- ✅ Маркеры: отображают все добавленные звуки
- ✅ React.memo: оптимизирует переренднеринг контейнера карты
- ✅ Всплывающие окна: показывают информацию о звуке при клике на маркер

### 5. Документация
- [2GIS MapGL React](https://docs.2gis.com/mapgl/start/react)
- [MapGL NPM Package](https://www.npmjs.com/package/@2gis/mapgl)

### 6. Переменные окружения
Создайте файл `.env.local` в корне проекта (или скопируйте из `.env.example`):
```
VITE_MAPGL_API_KEY=your_api_key_here
```

> ⚠️ **ВАЖНО**: Никогда не коммитьте `.env.local` файл в GitHub!
