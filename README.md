# StockPulse

Frontend for **StockPulse**: track US stocks, follow a watchlist, and see your portfolio's value and P&L, with charts, news and analyst ratings.
Built with React 19, Vite, Tailwind CSS 4 and GSAP.

Backend (required): [yehovahacademy/stockpulse-api](https://github.com/yehovahacademy/stockpulse-api)

## Features

- **Intro video:** plays every time the site opens. Scrolling (or arrow keys / swiping) moves the video forward and back, and reaching the end opens the site. A shorter "see you soon" version plays on logout.
- **Landing page:** animated, scroll-driven marketing page with smooth scrolling (Lenis).
- **Auth:** register and log in. The JWT is kept in `localStorage`, and expired sessions log out automatically.
- **Dashboard:** value, invested, P&L and today's change, a strip of holdings with 1-month sparklines, an interactive price chart (1M/3M/6M/1Y), watchlist movers, an allocation donut, P&L by stock, and market/company news.
- **Stocks:** browse popular US stocks, sort by top gainers and losers, and search.
- **Stock page:** price chart and day stats, analyst ratings (consensus plus a 4-month trend), next earnings date and estimates, company facts, and the last 7 days of news.
- **Watchlist & portfolio:** star stocks, and add, edit or remove holdings with live value and P&L.
- **Light / dark theme:** toggle in the header, saved per browser. It follows the system setting the first time, with no flash on load.
- **Collapsible sidebar:** collapses to an icon-only rail, and the choice is remembered.
- **Company logos:** shown everywhere a stock appears, with a coloured monogram as fallback.

## Getting started

Start the [backend](https://github.com/yehovahacademy/stockpulse-api) first (it runs on port 5000 by default). Then:

```bash
git clone https://github.com/yehovahacademy/StockPulse.git
cd StockPulse
npm install

cp .env.example .env    # points at http://localhost:5000/api by default

npm run dev             # http://localhost:5173
```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload on port 5173 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |

### Environment variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Base URL of the StockPulse API |

That's the only setting. **API keys for market data belong in the backend's `.env`, never here.** Anything prefixed `VITE_` is bundled into the JavaScript the browser downloads.

## Where the data comes from

The frontend only talks to the StockPulse API (`src/services/`). The backend fetches prices, charts, logos, news and analyst ratings from Twelve Data, Finnhub and Alpha Vantage, and caches them to stay within free-plan limits.

On a cold start (right after the backend restarts), some prices or sparklines may show "—" for up to a minute while those limits reset. The dashboard retries missing sparklines automatically, and price banners have a **Retry** button.

Prices are in **USD** and the app covers **US stocks**. The free market-data plans don't include Indian exchanges.

## Customising

### Intro video

The intro plays `public/intro.mp4` (muted, scroll-scrubbed). To change it, replace that file with another MP4 of the same name.

For the smoothest scrubbing, encode the video so every frame is a keyframe:

```bash
ffmpeg -i input.mp4 -c:v libx264 -g 1 -crf 23 -an public/intro.mp4
```

The **Intro** switch in the header controls whether the intro also plays on login and logout. It always plays when the site opens.

### Theme colours

All colours are CSS variables in `src/index.css`:

- The dark theme is the `@theme` block.
- The light theme overrides them under `html.light`.
- `.force-dark` pins a section to dark, used by the landing page and the intro.

Components use semantic Tailwind classes (`bg-ink-900`, `text-fg`, `text-mist-400`, `text-up`, `text-down`, ...), so changing a variable updates the whole app.

## Project structure

```
public/
  intro.mp4                 intro video
src/
  main.jsx, App.jsx         entry + providers (theme, auth, intro, toasts)
  routes/                   routes, protected/guest route guards
  layouts/                  AppLayout (sidebar + header), AuthLayout
  pages/                    Landing, Auth, Dashboard, Stocks, StockDetail, Watchlist, Portfolio
  components/
    intro/                  IntroOverlay (scroll-scrubbed video)
    landing/                landing page sections
    charts/                 PriceChart, Sparkline, AllocationDonut, PnlBars, AnalystRatings
    ui/                     buttons, cards, avatars, tabs, empty/error states, ...
  context/                  AuthContext, ThemeContext, IntroContext, ToastContext
  services/                 API calls (axios), one file per backend area
  hooks/                    useAsync, useCountUp, useTypewriter, useSmoothScroll, ...
  utils/                    formatting, response normalisers, portfolio maths
  index.css                 Tailwind setup, theme tokens, shared component classes
```

Pages load on demand: each route is its own JavaScript chunk, so the landing page doesn't download dashboard code.

Charts are hand-built SVG. There's no chart library, and every chart has hover tooltips and works in both themes.
