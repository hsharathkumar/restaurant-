# NOCTURNE Bar & Restaurant — Flat-Lay Asset Prompts & Deployment Guide

> **Site**: `NOCTURNE — BAR & RESTAURANT` ("Taste the Motion. Feel the Night.")  
> **Production URL**: `https://luxuryrestaurant-r26t.vercel.app/`  
> **Static Output Folder**: `nocturne-static/`

---

## Section A: 10-Image Flat-Lay Generation Prompts (100% Nocturne Edition)

### Global Art Direction & Lighting Lock
Use these shared constraints across every prompt so all generated assets composite cleanly inside the rotating `#hero-table` canvas without color-temperature or shadow mismatches:

- **Camera**: Strict 90° top-down orthographic flat-lay (zero perspective tilt or side angle).
- **Lighting**: Soft, diffused directional studio key light from the **top-left (11 o'clock)** with gentle warm-amber rim highlights (`#D4AF37` mood) and soft, grounded shadows falling softly toward the bottom-right (5 o'clock).
- **Tableware Standard**: Handmade **matte speckled dark-slate / charcoal stoneware plates** (dark obsidian-charcoal glaze with subtle mineral speckles and organic hand-thrown rim), centered cleanly with **~70–74% plate-to-frame diameter ratio** on a `1024×1024` (or `2048×2048`) square canvas so every dish aligns seamlessly during table rotation.
- **Transparency**: Request a pure transparent background (`PNG` / `WebP` with alpha channel). If your image model does not output native alpha transparency, append `isolated on a solid pure white #FFFFFF studio background, clean hard edge around plate shadow` and run a background-removal pass (e.g., `rembg`, Figma, or Photoshop) before exporting `.webp`.

---

### Prompt 1 — Seamless Tablecloth Texture (`tablecloth-linen.webp`)
**Target use**: Rotating background surface beneath the hero plates (`#hero-table`).

> **Prompt**:  
> Seamless tileable top-down macro photograph of a luxury woven Belgian linen tablecloth in warm charcoal-espresso and muted dark-cream slub weave, subtle organic thread texture and fine matte fabric grain, understated dark-luxury Michelin dining table aesthetic matching `#0A0A0A` obsidian and `#D4AF37` antique brass accents, completely flat 90-degree orthographic overhead view, perfectly even diffused lighting with zero vignette, zero creases, zero objects, seamless repeating pattern on all four edges --tile --ar 1:1

*Alternative warm stone-cream contrast weave (if testing a lighter surface under dark slate plates):*
> **Prompt (Alt)**:  
> Seamless tileable top-down macro photograph of a luxury heavy-weight oatmeal dark-cream woven linen tablecloth with warm charcoal-taupe undertones and fine slub weave, rich editorial fine-dining textile, strictly 90-degree flat overhead view, uniform soft studio lighting, zero vignette, zero wrinkles, zero props, seamless repeating edges --tile --ar 1:1

---

### Prompt 2 — Seared Scallops (`seared-scallops`)
**Menu copy**: *Pan-seared scallops with truffle beurre blanc, microgreens*

> **Prompt**:  
> Strict 90-degree top-down flat-lay food photography of three thick pan-seared Hokkaido sea scallops with deep golden-amber caramelized crusts, resting in a velvety pool of pale ivory truffle beurre blanc sauce speckled with shaved black truffle, garnished with delicate red amaranth microgreens and a tiny fleck of 24k edible gold leaf, plated on a centered handmade matte speckled dark-slate charcoal stoneware coupe plate (plate fills ~72% of square frame), soft directional studio lighting from top-left (11 o'clock), editorial fine-dining minimalism, Nocturne luxury restaurant aesthetic, isolated on a clean transparent background, ultra-sharp macro detail, 8k, no text, no cutlery, no hands --ar 1:1

---

### Prompt 3 — Wagyu Tartare (`wagyu-tartare`)
**Menu copy**: *Hand-cut wagyu, quail egg, crispy shallots, black garlic aioli*

> **Prompt**:  
> Strict 90-degree top-down flat-lay food photography of hand-cut ruby-red A5 wagyu beef tartare molded into an architectural cylinder, crowned with a glossy golden cured quail egg yolk in the center, scattered crispy golden-brown shallots, delicate dots of jet-black garlic aioli, and two crisp golden toasted brioche soldiers arranged neatly beside it, plated on a centered handmade matte speckled dark-slate charcoal stoneware plate (plate fills ~72% of square frame), soft directional studio lighting from top-left (11 o'clock), fine-dining luxury presentation, isolated on a clean transparent background, ultra-sharp detail, 8k, no text, no cutlery --ar 1:1

---

### Prompt 4 — Burrata & Heirloom Tomato (`burrata-tomato`)
**Menu copy**: *Creamy burrata, heirloom tomatoes, aged balsamic, basil oil*

> **Prompt**:  
> Strict 90-degree top-down flat-lay food photography of a plump fresh artisanal burrata cheese slightly torn open to reveal creamy stracciatella curds, surrounded by jewel-toned heirloom tomato slices in crimson, golden-amber, and deep purple-green, finished with glossy droplets of vibrant emerald basil oil, thin ribbons of aged Modena balsamic reduction, small fresh sweet basil leaves, and flaky sea salt crystals, plated on a centered handmade matte speckled dark-slate charcoal stoneware plate (plate fills ~72% of square frame), soft directional studio lighting from top-left (11 o'clock), editorial luxury dining style, isolated on a clean transparent background, 8k, no text, no cutlery --ar 1:1

---

### Prompt 5 — Ribeye 14oz (`ribeye-14oz`)
**Menu copy**: *Dry-aged ribeye, roasted bone marrow, charred broccolini*

> **Prompt**:  
> Strict 90-degree top-down flat-lay food photography of a thick-cut 14oz dry-aged prime ribeye steak, expertly seared with dark Maillard crust and sliced into thick medallions revealing a rosy medium-rare center, accompanied by a halved roasted bone marrow canoe glazed with herb-shallot crumbs and three stalks of blistered charred broccolini, finished with pyramid sea salt flakes and cracked black pepper, plated on a centered handmade matte speckled dark-slate charcoal stoneware dinner plate (plate fills ~72% of square frame), soft directional studio lighting from top-left (11 o'clock), luxury steakhouse fine-dining presentation, isolated on a clean transparent background, 8k, no text, no cutlery --ar 1:1

---

### Prompt 6 — Chilean Sea Bass (`chilean-sea-bass`)
**Menu copy**: *Miso-glazed sea bass, forbidden rice, yuzu beurre blanc*

> **Prompt**:  
> Strict 90-degree top-down flat-lay food photography of a thick caramelized miso-glazed Chilean sea bass fillet with glistening amber-lacquered edges, served beside a neatly pressed round timbale of glossy black forbidden rice, surrounded by a silky warm-ivory yuzu beurre blanc emulsion, garnished with delicate curled yellow yuzu zest and micro-cilantro, plated on a centered handmade matte speckled dark-slate charcoal stoneware plate (plate fills ~72% of square frame), soft directional studio lighting from top-left (11 o'clock), contemporary haute cuisine minimalism, isolated on a clean transparent background, 8k, no text, no cutlery --ar 1:1

---

### Prompt 7 — Duck Confit (`duck-confit`)
**Menu copy**: *Slow-cooked duck leg, cherry reduction, creamy polenta*

> **Prompt**:  
> Strict 90-degree top-down flat-lay food photography of a slow-cooked duck leg confit with burnished mahogany crispy skin, resting over a smooth velvety pool of golden-cream polenta, accented with a glossy ruby-crimson cherry reduction glaze, a few roasted dark cherries, and a crisp fresh thyme sprig, plated on a centered handmade matte speckled dark-slate charcoal stoneware plate (plate fills ~72% of square frame), soft directional studio lighting from top-left (11 o'clock), luxury European fine dining aesthetic, isolated on a clean transparent background, 8k, no text, no cutlery --ar 1:1

---

### Prompt 8 — Chocolate Decadence (`chocolate-decadence`)
**Menu copy**: *70% dark chocolate torte, raspberry coulis, vanilla gelato*

> **Prompt**:  
> Strict 90-degree top-down flat-lay food photography of an artisanal 70% dark Valrhona chocolate ganache torte slice with a deep satin cocoa mirror glaze, paired with an artistic swoosh of vibrant crimson raspberry coulis, a smooth quenelle of speckled Madagascar vanilla bean gelato, crushed roasted hazelnuts, and a delicate whisper of 24k edible gold leaf, plated on a centered handmade matte speckled dark-slate charcoal stoneware dessert plate (plate fills ~72% of square frame), soft directional studio lighting from top-left (11 o'clock), Michelin patisserie presentation, isolated on a clean transparent background, 8k, no text, no spoons --ar 1:1

---

### Prompt 9 — Crème Brûlée (`creme-brulee`)
**Menu copy**: *Classic vanilla bean custard, caramelized sugar, fresh berries*

> **Prompt**:  
> Strict 90-degree top-down flat-lay food photography of a classic Madagascar vanilla bean crème brûlée served in a wide shallow matte speckled dark-slate charcoal stoneware dish centered on a matching dark-slate stoneware underplate (plate fills ~72% of square frame), featuring a glass-crisp amber-caramelized burnt sugar crust, topped neatly on one side with fresh blackberries, raspberries, a small blueberry, and a tiny fresh mint leaf tip, soft directional studio lighting from top-left (11 o'clock), luxury French patisserie styling, isolated on a clean transparent background, 8k, no text, no spoons --ar 1:1

---

### Prompt 10 — 4×4 Garnish & Ingredient Sprites (`garnish-sprites-grid.webp`)
**Target use**: Floating accent sprites around the hero plate (`14` loose garnishes arranged on a `4×4` grid for easy slicing into individual sprite assets).

> **Prompt**:  
> Strict 90-degree top-down flat-lay studio photography sprite sheet arranged cleanly inside an invisible 4x4 grid (16 equal square cells, 14 filled cells + 2 bottom-right cells left empty, generous clear margin inside each cell so nothing touches or overlaps), isolated on a clean transparent background, consistent soft top-left (11 o'clock) studio lighting, crisp edges, ultra-sharp macro food styling.  
> Cells from left to right, top to bottom:  
> 1) Paper-thin shaved black Perigord truffle slices;  
> 2) Delicate crumpled 24k edible gold leaf flakes;  
> 3) Loose cluster of fresh red amaranth and micro-basil microgreens;  
> 4) Pinch of deep crimson saffron threads;  
> 5) Small scatter of crisp golden fried shallots;  
> 6) Single smoky charred lime wheel slice;  
> 7) Three glossy fresh heirloom sweet basil leaves;  
> 8) Two glossy dark crimson Luxardo maraschino cherries with stems;  
> 9) Small pile of crisp pyramid Maldon sea salt flakes;  
> 10) Fine shimmer scatter of edible gold dust;  
> 11) Two whole dried star anise pods;  
> 12) Small scatter of crushed roasted hazelnuts;  
> 13) Delicate curled ribbons of bright yellow yuzu zest;  
> 14) Three vibrant edible micro-flowers (deep purple viola and blue borage blossoms);  
> 15) Empty transparent cell;  
> 16) Empty transparent cell.  
> No grid lines, no borders, no labels, no text, no plates --ar 1:1

#### Exporting Generated Images into `nocturne-static/assets/`
Once you generate and trim/remove backgrounds:
1. Export full-resolution WebP (`max 1200px` wide, quality `85`) into `nocturne-static/assets/full/<slug>.webp`.
2. Export lightweight progressive thumbnails (`max 320px` wide, quality `78`) into `nocturne-static/assets/thumb/<slug>.webp`.
3. Slice Prompt 10's `4×4` grid into 14 square `256×256` transparent `.webp` sprites (or reference the sheet via CSS `background-position` / sprite indices `0..13` in `data.js`).

---

## Section B: Deploying `nocturne-static` to Vercel & Google Search Console

### 1. Pre-Flight Checklist
Verify `I:\Luxury Bar Restaurant Website\nocturne-static\` contains:
- `index.html`, `styles.css`, `data.js`, `app.js`
- `assets/thumb/` and `assets/full/`
- `robots.txt`, `sitemap.xml`, `vercel.json`

Test locally before pushing:
```powershell
cd "I:\Luxury Bar Restaurant Website\nocturne-static"
npx --yes serve . -l 4173
# Open http://localhost:4173 and confirm zero 404s or console errors
```

---

### 2. Deploy Option A — Direct Vercel CLI (`vercel --prod`)
Fastest way to publish `nocturne-static/` directly to `https://luxuryrestaurant-r26t.vercel.app`:

```powershell
# 1. Install Vercel CLI once (if not installed)
npm install -g vercel

# 2. Authenticate and link to the existing Vercel project
cd "I:\Luxury Bar Restaurant Website\nocturne-static"
vercel login
vercel link
# -> Select your scope, choose "Link to existing project", and select "luxuryrestaurant-r26t" (or your project name).
# -> When asked "In which directory is your code located?", enter "."

# 3. Deploy to production
vercel --prod
```

---

### 3. Deploy Option B — Replace / Update the GitHub Repo (`hsharathkumar/restaurant-`)
Currently, the git repository at `I:\Luxury Bar Restaurant Website\luxuray\` tracks `origin` = `https://github.com/hsharathkumar/restaurant-.git` (`main` branch). Choose **one** of these clean workflows:

#### Approach 1 (Recommended — Safe Branch / Root Switch without losing React source)
Keep the old React app in history or a branch, and serve `nocturne-static` cleanly:
```powershell
# Option 1A: Copy nocturne-static into the repo under a folder or orphan branch
cd "I:\Luxury Bar Restaurant Website"

# Create a clean backup branch of the existing React app first
git -C luxuray branch backup-react-app main

# Copy static site files into a clean staging folder or push nocturne-static as a dedicated branch
cd nocturne-static
git init
git checkout -b static-site
git remote add origin https://github.com/hsharathkumar/restaurant-.git
git add .
git commit -m "feat: Nocturne Bar & Restaurant static luxury site"
git push -u origin static-site
```
Then in **Vercel Dashboard -> Project Settings -> Git**:
- Set **Production Branch** to `static-site` (or keep `main` if you force-push/replace `main` below),
- Set **Framework Preset** to `Other`, **Build Command** to *(empty)*, and **Output Directory** to `.`.

#### Approach 2 (Replace `main` directly with `nocturne-static`)
If you want `main` on `https://github.com/hsharathkumar/restaurant-.git` to contain **only** the fast static site:
```powershell
# Back up the old React main branch first!
cd "I:\Luxury Bar Restaurant Website\luxuray"
git push origin main:backup-react-app

# Now publish nocturne-static as the new main branch
cd "I:\Luxury Bar Restaurant Website\nocturne-static"
git init
git checkout -b main
git remote add origin https://github.com/hsharathkumar/restaurant-.git
git add .
git commit -m "feat: deploy static NOCTURNE luxury bar & restaurant website"
git push --force-with-lease origin main
```
In **Vercel Dashboard -> Project Settings -> Build & Deployment**:
- **Framework Preset**: `Other`
- **Root Directory**: `./`
- **Build Command**: *(leave blank / override off)*
- **Output Directory**: `.` (or leave blank for static root)
- Trigger **Redeploy** from the latest commit.

---

### 4. Verify Vercel Primary Domain & Security/Cache Headers
1. Open **Vercel Dashboard -> `luxuryrestaurant-r26t` -> Settings -> Domains**.
2. Confirm `luxuryrestaurant-r26t.vercel.app` is listed as **Production** (or attach your custom domain, e.g., `nocturnerestaurant.com`, and set `luxuryrestaurant-r26t.vercel.app` to redirect to the primary domain if using a custom domain).
3. Verify live files after deploy:
   - `https://luxuryrestaurant-r26t.vercel.app/` (HTTP 200)
   - `https://luxuryrestaurant-r26t.vercel.app/robots.txt` (returns `Allow: /` and `Sitemap:` line)
   - `https://luxuryrestaurant-r26t.vercel.app/sitemap.xml` (valid XML)
4. Check response headers via PowerShell or browser DevTools:
   ```powershell
   curl.exe -I https://luxuryrestaurant-r26t.vercel.app/styles.css
   ```
   Confirm `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Cache-Control` from `vercel.json` are present.

---

### 5. Google Search Console Verification & Sitemap Submission
1. Go to [Google Search Console](https://search.google.com/search-console) and click **Add Property -> URL prefix**.
2. Enter:
   ```text
   https://luxuryrestaurant-r26t.vercel.app/
   ```
3. Under **Verify ownership**, select **HTML tag** and copy the verification meta tag, which looks like:
   ```html
   <meta name="google-site-verification" content="YOUR_VERIFICATION_TOKEN" />
   ```
4. Paste that `<meta>` tag inside `<head>` of `nocturne-static/index.html`, then redeploy (`vercel --prod` or `git push`).
5. Click **Verify** in Google Search Console.
6. Once verified:
   - Open **Sitemaps** in the left sidebar.
   - Submit `sitemap.xml` (full URL: `https://luxuryrestaurant-r26t.vercel.app/sitemap.xml`) and confirm status reads **Success**.
   - Open **URL Inspection**, paste `https://luxuryrestaurant-r26t.vercel.app/`, run **Test Live URL**, and click **Request Indexing**.
