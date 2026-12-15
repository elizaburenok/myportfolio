# Прототипы на shadcn/ui

Отдельное Vite + React + TypeScript приложение и общий источник компонентов для инструмента исследования в родительском проекте. Создано из пресета `b1Vozga8` командой `pnpm dlx shadcn@latest init --preset b1Vozga8 --template vite`. Все доступные компоненты shadcn добавлены как локальные исходники в `src/components/ui/`; их можно менять под задачи продукта.

## Запуск

```bash
cd shadcn-prototypes
pnpm install
pnpm dev
```

Проверки: `pnpm build` и `pnpm lint`.

## Как собирать экраны

Создавайте экраны в `src/` и импортируйте компоненты из `@/components/ui`, например:

```tsx
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
```

Стили и тема находятся в `src/index.css`, настройки shadcn — в `components.json`. Новые компоненты можно добавить командой `pnpm exec shadcn add <имя>`.
