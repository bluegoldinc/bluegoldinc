# Deploy BlueGoldInc to Hostinger (PHP + MySQL + SMTP OTP)

The dashboard now uses a **real backend**: accounts, OTP emails, balances, the
global 210,000,000 mining cap and the leaderboard all live on the server. The
frontend (index/about/dashboard) talks to PHP files in `/api`.

> ⚠️ The dashboard will NOT work from `file://` or a static-only host. It needs
> PHP + MySQL (Hostinger shared hosting has both).

## 1. Create the MySQL database (hPanel → Databases → MySQL Databases)
- Create a database + user, note: **DB name, DB user, DB password** (host is usually `localhost`).

## 2. Create the email mailbox (hPanel → Emails)
- Create **noreply@bluegoldinc.xyz** and set a password.
- SMTP: `smtp.hostinger.com`, port **465** (SSL).

## 3. Configure the API
- In `api/`, copy `config.example.php` → **`config.php`**.
- Fill in the MySQL values (step 1) and SMTP values (step 2).

## 4. Upload the site
Upload everything into `public_html/` keeping the structure:
```
public_html/
├── index.html  about.html  dashboard.html
├── css/   js/   assets/        (assets/logo.png included)
└── api/   (config.php, lib.php, install.php, *.php)
```
(Use hPanel File Manager or FTP. You can zip the project and "Extract" in File Manager.)

## 5. Initialize the database — run ONCE
Visit: `https://bluegoldinc.xyz/api/install.php`
You should see `{"ok":true,"message":"Installed..."}`. Then **delete install.php**.

## 6. Test
1. Open `https://bluegoldinc.xyz/dashboard.html`.
2. Enter your email → check inbox for the 6-digit code → verify → you're in.
3. Solve the captcha → your balance, the global supply bar, history and the
   leaderboard update — and persist after refresh / on other devices.

## 7. Email deliverability (so OTP doesn't hit spam)
In hPanel → DNS, make sure **SPF, DKIM, DMARC** records exist for `bluegoldinc.xyz`
(Hostinger usually adds SPF/DKIM automatically for mailboxes it hosts). If codes
land in spam, verify these records.

## Security notes
- Use **HTTPS** (free SSL in hPanel → SSL). Cookies are set `Secure` on https.
- Keep `config.php` private (never commit it publicly). `git`-ignore it.
- Delete `install.php` after setup.
- All rewards, the cooldown, and the 210,000,000 cap are enforced **server-side**,
  so balances can't be faked from the browser.

## How it maps to your concept
- **Login OTP** → `request-otp.php` emails a code via your SMTP; `verify-otp.php`
  checks it and starts a session cookie.
- **Mining saved automatically** → every solved captcha is credited in the DB by
  `claim.php`; on next login `me.php` loads your existing balance + history.
- **Captcha** → generated & checked on the server (`captcha.php` / `claim.php`);
  difficulty escalates (easy → hard → expert image captchas). *(Audio captcha is
  deferred — it needs a server-side TTS service; can be added later.)*

## Tweakables (in `api/config.php`)
- `MINING_CAP` — community-mineable supply (default 210,000,000).
- reward per level — edit `level_for()` in `api/lib.php`.
- `CLAIM_COOLDOWN`, `OTP_TTL`, `SESSION_TTL`.

## Local testing (optional)
Install XAMPP/MAMP (PHP + MySQL), put the project in the web root, create a local
DB, set `config.php`, visit `http://localhost/api/install.php`, then
`http://localhost/dashboard.html`.
