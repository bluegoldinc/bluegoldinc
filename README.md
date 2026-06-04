![BlueGoldInc — $BEGICOIN](assets/banner.png)

# BlueGoldInc — $BEGICOIN

Digital blue gold. A decentralized coin with a **1,000,000,000** max supply, of
which **210,000,000 (21%)** is mined by humans solving CAPTCHAs (Proof-of-Human).
The site is static HTML/CSS/JS with an animated 3D background, and the dashboard is
backed by a small PHP + MySQL API (email-OTP login, server-validated captcha mining,
live global supply, leaderboard & history).

## Structure
```
.
├── index.html          # landing page (hero, $BEGICOIN, how it works, why)
├── about.html          # whitepaper · tokenomics · roadmap
├── dashboard.html      # mining dashboard (login + captcha + leaderboard)
├── css/                # styles.css, dashboard.css
├── js/                 # main.js, orb.js (3D background), dashboard.js (API client)
├── assets/             # banner.png, logo.png, card images
├── api/                # PHP backend (config.example.php, *.php)
└── DEPLOY-HOSTINGER.md # step-by-step deploy guide
```

## ✏️ Editing the contract address (CA)
Open **`index.html`**, find this line in the `#token` section and change `coming soon`
to your real CA — **that's the only edit needed**:
```html
<code class="ca-addr" id="caAddr">coming soon</code>
```
Both update automatically:
- the **Copy** button copies that CA, and
- the **Buy on pump.fun** button links to `https://pump.fun/coin/<your-CA>`.

(While it says `coming soon`, the Buy button just opens pump.fun's homepage.)

## Run / deploy
- **Static pages** (index/about) work by just opening the files or any static host.
- **Dashboard** needs the PHP backend → see **[DEPLOY-HOSTINGER.md](DEPLOY-HOSTINGER.md)**.
  Copy `api/config.example.php` → `api/config.php` and fill in MySQL + SMTP.

## 🔒 Security
- **Never commit `api/config.php`** — it holds your DB and email passwords.
  It is already in `.gitignore`; only `api/config.example.php` (a template) is tracked.
- If you upload to a **public** GitHub repo, double-check `api/config.php` is NOT
  included. (If unsure, make the repo **private**.)
- Use HTTPS in production.

## Tokenomics
| Allocation | Amount | % |
|---|---|---|
| Max supply | 1,000,000,000 $BEGICOIN | 100% |
| Mining / community (CAPTCHA) | 210,000,000 | 21% |
| Ecosystem, treasury, team, liquidity, marketing | 790,000,000 | 79% |

Mining stops automatically once 210,000,000 $BEGICOIN have been mined.

## Links
- Website: https://bluegoldinc.xyz
- Buy on pump.fun · GitHub · Telegram · X (see the site footer)
