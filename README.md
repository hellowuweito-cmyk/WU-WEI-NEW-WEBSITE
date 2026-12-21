# Wu Wei Tō

Sito di Martina Wu. Testi e immagini si modificano da Pages CMS (https://app.pagescms.org):
le schede del pannello scrivono nei file della cartella `content/`, le immagini vanno in `img/`.

- `index.html` — struttura e grafica del sito
- `content.js` — legge i file di `content/` e li inserisce nella pagina
- `.pages.yml` — configurazione del pannello Pages CMS


## When the domain is connected

1. In `index.html`, replace every `SITE_URL` with the address of the site, without a final slash (for example `https://www.example.com`). These lines make the link preview (photo, title, description) appear when the site is shared, and tell Google that the Japanese version is at `?lang=ja`.
2. The preview photo is `img/share.jpg` (1200 × 630 px). Replace it with another photo of the same size to change it.

## Photos

Photos uploaded from Pages CMS are resized automatically by `.github/workflows/resize-images.yml`: at most 1600 px on the longest side, compressed. Nothing to do by hand.


## Pages

The site is made of separate pages, each with its own address:

| Address | Page |
| --- | --- |
| `/` | Home: cover and index |
| `/about/` | About |
| `/about/training/` | Studies and training |
| `/tea-ceremonies/` | Tea ceremonies: photo and name of each ceremony |
| `/tea-ceremonies/leaves-in-a-bowl/` … | One page per ceremony, written automatically |
| `/archive/` | The Archive, with the commissions at the bottom (`/archive/#arc-commissions`) |
| `/archive/001/`, `/archive/002/` … | One page per piece, written automatically |
| `/shop/` | Shop, with How the Shop works (`/shop/#shop-how`) |
| `/courses/` | Lessons and guides |
| `/writing/` | Writing |
| `/contact/` | Contact |
| `/privacy/`, `/terms/` | Privacy and Terms of sale |

Shared look and behaviour: `assets/site.css` and `assets/site.js`. Texts and images come from `content/*.json`, edited in Pages CMS.

### Piece pages

When The Archive changes in Pages CMS, `.github/workflows/build-pieces.yml` runs `scripts/build_pieces.py`, which writes one page per piece from the template `archive/_piece.html`. A piece's address is its number: piece 001 is at `/archive/001/`. Pages of pieces removed from The Archive are deleted automatically.

### Ceremony pages

When Tea ceremonies change in Pages CMS, `.github/workflows/build-ceremonies.yml` runs `scripts/build_ceremonies.py`, which writes one page per ceremony from the template `tea-ceremonies/_ceremony.html`. The address comes from the field "Page address" (for example `leaves-in-a-bowl` gives `/tea-ceremonies/leaves-in-a-bowl/`). Pages of ceremonies removed in Pages CMS are deleted automatically.

## Notes: still to do

- **Commissions on The Archive:** "I also work on commission" is now a black panel, closed at first. It opens from the "Request a commissioned piece" button under the pieces, from "Commissioned teaware" beside the title, and from any link to `archive/#arc-commissions` (for example from the Shop).
- **Courses is switched off** (Pages CMS → Site settings → Show Courses). While it is off, Courses is not in the menu and `/courses/` sends visitors to the home page. To check the page while it is off, open `/courses/?preview`. Lessons and guides can still be edited in Pages CMS.
- **Drop list (Shop):** the "Join the drop list" field sends e-mails to a Kit form. Until the Kit form address is set in Pages CMS (Shop → Drop list), the field answers "The drop list opens soon." Paid Substack subscribers are told about drops separately, before the drop list.
- **Contact form:** messages are sent through Web3Forms (free, 250 a month) once its access key is in Pages CMS (Site settings → Contact form key). Without the key, the form opens the visitor's e-mail app with the message ready. A link such as `contact/?topic=commissioned` preselects the subject.

### Japanese (switched off for now)

The Japanese version is complete in the code but hidden until a native speaker has checked the texts. To switch it on, open `i18n.js` and change `var JAPANESE_ON = false;` to `true`. The EN / 日本語 switch then appears in the menu. Japanese texts can still be written in Pages CMS (the fields ending in JA) while it is off.
