# Eliza Burenok — Portfolio

Портфолио на Vite, React и TypeScript по [новому макету Figma](https://www.figma.com/design/DoN18tOC8qla0R8XMEsCEZ/Untitled?node-id=1125-19004). Два блока: короткое представление со сменой категорий и статичная объёмная галерея проектов.

## Запуск

Дополнительная светлая версия: `/?style=cream`. Это копия исходной композиции, типографики, геометрии карточек и взаимодействий по `/`, в которой изменена только цветовая палитра. Светлые цвета изолированы в `src/cream.css`; исходный тёмный вариант доступен по `/`.

Нужен Node.js 22.12 или новее.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

`npm run build` проверяет TypeScript и собирает страницу в `dist/`. `npm run preview` запускает просмотр сборки. Для Vercel: preset Vite, команда `npm run build`, output `dist`.

`npm run prepare:images` обновляет WebP-обложки и текстуры из локальных исходников. Текстуры сохраняются в пределах 1536 × 1536 без увеличения исходника, с качеством WebP 95. WebGL учитывает плотность экрана до 2×, использует mipmaps и максимальную поддерживаемую анизотропную фильтрацию для чёткости при наклоне. Изображения заполняют карточки с центральной обрезкой и сохранением пропорций; полный кадр доступен в окне проекта. Повышение разрешения исходных скриншотов требует замены самих исходников.

## Контент

Visitor analytics and exclusion of your own test visits: [setup and browser exclusion links](docs/analytics.md). The implementation uses Vercel Web Analytics and runs only on the production portfolio hostname.

- `src/content/showcase.ts`: категории с иконками, порядок карточек, названия, обложки и содержимое модальных окон. Три группы Feature / Goal / Result заполняются в `overview` каждого проекта; если подтверждённого текста нет, окно показывает временную подпись. Категории fintech / e-commerce / healthtech — временный список до уточнения автора.
- `src/App.tsx`: имя и профессиональная подпись.
- `portfolio-profile.md`: исходные редакционные материалы. Из них подготовлен текст кейса бухгалтерии; остальные окна содержат обложку и сообщение о будущем рассказе. Рабочие названия требуют проверки автором.
- `src/images/logo/`: сохранённые оригинальные логотипы Точки, Самоката, СберЗдоровья и портрет.
- `src/images/`: все оригинальные SVG предыдущей версии сохранены.
- `src/assets/projects/`: облегчённые копии SVG. Векторные элементы и размеры сохранены, встроенные растровые картинки уменьшены максимум до 1800 × 1200 и перекодированы в WebP. Обложки в галерее кадрируются по центру; изображения в модальных окнах показаны целиком.

## Движение и взаимодействия

- `CategoryCycle.tsx`: около 3 секунд на чтение, затем плавный переход слова и иконки длительностью 0,7 секунды. Текст остаётся обычным HTML, ширина строки постоянна.
- `ProjectCarousel.tsx`: lightweight SVG loading silhouettes with a soft light pulse. The WebGL bundle is loaded lazily; the placeholder fades into the actual gallery once textures are loaded. No artificial loading delay. Local-only preview: `?gallery-loading`. Reduced motion disables the pulse and crossfade.
- `WebGLCarousel.tsx`: Three.js + React Three Fiber 9. Radial solid cards rotate as one ring, completing a revolution in 40 seconds. WebGL handles depth; hover does not pause the ring. Opening a project and reduced motion pause it. Keyboard users get a focus-revealed project list; WebGL failures fall back to an image gallery.
- Architecture reference: [Wawa Sensei R3F carousel](https://github.com/wass08/r3f-carousel-slider), [live demo](https://3d-carousel.wawasensei.dev/). This implementation uses radial solid cards and continuous rotation instead of inward-facing curved planes, transparent shaders, and drag/snapping. No source files from the example are vendored.
- `src/assets/covers/invite-2-texture.svg`: WebGL-safe copy without the HTML backdrop-blur `foreignObject`. The original SVG remains in the project dialog. The optional `texture` field in `showcase.ts` selects this copy.
- `LegacyProjectCarousel.tsx`: previous CSS implementation, used only by `?card-demo`.
- Нажатие на карточку открывает соответствующий проект. Кнопки движения галереи удалены.
- `ProjectDialog.tsx`: нативный dialog с блокировкой прокрутки страницы, закрытием кнопкой, Escape или по фону, возвратом фокуса и анимацией появления/исчезновения.
- `useReducedMotion.ts`: учитывает системное уменьшение движения для смены категорий и появления модального окна.
- `src/page.css`: композиция, 3D-поверхности, мобильная версия и оформление кейсов. Основные цвета и шрифтовой стек — в `src/design-system/tokens.css`.

Текст показывается шрифтом Suisse Int’l, если он установлен, иначе Helvetica Neue / Arial. Внешние шрифты и сервисы не загружаются.

## Сохранённая версия

`backups/portfolio-before-redesign-2026-11-19.tar.gz` содержит исходники, изображения, настройки и тексты до переделки. Архив не входит в production-сборку. Старые компоненты CardStack и IndexSection, а также `src/content/portfolio.ts` сохранены, но новая страница их не использует.
