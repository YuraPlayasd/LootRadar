# LootRadar

Українська геймерська платформа-агрегатор знижок, історичних мінімумів та роздач у Steam (статичний фронтенд-проєкт).

## Стек технологій

- **HTML5** — семантична розмітка з підтримкою доступності (`a11y`, WCAG 2.1 AA, `aria-*`, `role="group"`, `role="alert"`, `role="dialog"`)
- **Tailwind CSS v3.4 (скомпільований мініфікований `assets/css/tailwind.min.css`)** + власні дизайн-токени в `styles.css`
- **Vanilla JavaScript** — мініфіковані модулі (`assets/js/*.min.js`), wishlist (`localStorage`), валідація форми, калькулятор та медіаплагіни
- **CI/CD** — автоматична перевірка артефактів і деплой на Vercel через **GitHub Actions** (`.github/workflows/deploy.yml`)
- **SEO & Оптимізація** — `robots.txt`, `sitemap.xml`, `vercel.json` (Cache-Control + security headers), `canonical`, Open Graph, оптимізовані WebP-постери та `logo.svg`
- **JS-бібліотеки через CDN (jsDelivr, `defer`)**:
  - **Swiper.js v11** — адаптивний слайдер відгуків спільноти (`#reviews`, лінива ініціалізація через `IntersectionObserver`, 6 слайдів, `loop`, `autoplay`, брейкпоінти `320/768/1024`)
  - **Fancybox v5** — інтерактивна модальна галерея ігрових хітів (`#gallery`, альбом `data-fancybox="lootradar-gallery"`, WebP-постери, перехід `fade`, зум `maxScale: 3`)
  - **Typed.js v2.0.12** — ефект друкування слоганів у Hero-секції (`#typed-text`)

## Аудит продуктивності, доступності та CI/CD (ЛР № 12)

- **Performance**: заміна runtime `cdn.tailwindcss.com` на статично скомпільований `assets/css/tailwind.min.css`, перекодування 11 постерів ігор у справжній WebP (-66% розміру), очищення C2PA-метаданих `logo.svg` (109 КБ → 8.4 КБ), адаптивний `preload` LCP-зображення Hero (`hero.bg-mobile.webp`), відкладене завантаження фонового відео, лінива ініціалізація Swiper через `IntersectionObserver` (0 мс Forced Reflow), `defer` і мініфікація JS-модулів, кешування в `vercel.json`.
- **Accessibility & SEO**: виправлення контрасту `#calc-commission-row` (WCAG AA ≥ 4.5:1), усунення `aria-prohibited-attr` та `label-content-name-mismatch`, глобальні `:focus-visible` стилі, збільшення мобільних tap-targets, додано `canonical`, Open Graph, Twitter Card, `robots.txt` та `sitemap.xml`.
- **CI/CD**: конвеєр `.github/workflows/deploy.yml` автоматично перевіряє наявність релізних файлів, валідує синтаксис JS (`node --check`) та розгортає продакшн-версію на Vercel при кожному `git push` у гілку `main`.

## Структура проєкту

```text
LootRadar/
├── index.html                   # Головний лендинг, галерея (#gallery), відгуки (#reviews), форма (#feedback)
├── account.html                 # Сторінка кабінету користувача (демо Steam OpenID 2.0 та wishlist)
├── styles.css                   # CSS-токени, кастомізація Swiper/Fancybox/Typed та утиліти
├── assets/
│   ├── icons/                   # SVG-іконки інтерфейсу
│   ├── images/                  # Зображення ігор, логотип та фон банера
│   ├── js/
│   │   ├── media-plugins.js     # Ініціалізація та конфігурація Swiper.js, Fancybox v5 та Typed.js
│   │   ├── validation.js        # Модульна клієнтська валідація форми зворотного зв'язку
│   │   └── widget.js            # Інтерактивний віджет калькулятора бюджету Steam Sale (ЛР № 11)
│   └── video/                   # Відеоматеріали
└── README.md
```

## Інтерактивний віджет та обробка Edge Cases (ЛР № 11)

- **Калькулятор бюджету та економії Steam Sale (`#savings-calculator` + `assets/js/widget.js`)** — автономний Vanilla JS-модуль (IIFE + `data-lr-calculator` для ізоляції та підтримки кількох екземплярів) із 7 параметрами (`#calc-games-count`, `#calc-avg-price`, `#calc-sale-tier`, `#calc-extra-discount`, `#calc-opt-alerts`, `#calc-opt-dlc`, `#calc-opt-commission`), миттєвим перерахунком на подіях `input`/`change` та трирівневим захисним програмуванням (HTML5 `min/max/required` + JS-валідація/нормалізація проти `NaN`, `Infinity`, `0`, від'ємних, дробових і надвеликих чисел, підміни `<select>` та Double-Clicking + XSS-безпечний рендеринг через `.textContent`).

## Динамічні медіакомпоненти (ЛР № 10)

- **Hero-секція (`#hero` + Typed.js)** — друкована анімація 4 слоганів платформи в `#typed-text` із підтримкою `prefers-reduced-motion`.
- **Галерея ігрових хітів (`#gallery` + Fancybox v5)** — адаптивна CSS Grid сітка з 6 локальних постерів (`witcher3`, `rdr2`, `portal2`, `hogwarts`, `cyberpunk`, `stalker2`), об'єднаних в альбом `lootradar-gallery` із ефектом `fade`, масштабуванням до `3x`, панеллю мініатюр та українською локалізацією.
- **Відгуки спільноти (`#reviews` + Swiper.js v11)** — 6 семантичних карток-слайдів із рейтингом 5 зірок, нескінченним циклом, автоплеєм кожні 3.5 с із паузою при наведенні, адаптивними брейкпоінтами (1 / 2 / 3 слайди) та доступними кнопками навігації.

## Форма зворотного зв'язку та клієнтська валідація (ЛР № 9)

Секція `#feedback` у `index.html` та скрипт `assets/js/validation.js` реалізують адаптивну форму з перевіркою даних на стороні клієнта (`#username`, `#email`, `#phone`, `#steamProfile`, `#topic`, `#message`, `#agreement`), підтримкою автозаповнення браузера, блокуванням кнопки надсилання до повної валідності та доступним модальним вікном `#successModal`.
