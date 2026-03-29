# ⚽ KickOff News — Football News Website + CMS

A premium football news website with a built-in mini CMS. Deploy to Vercel or Netlify with zero configuration.

## 🚀 Quick Start

Just open `index.html` in your browser — the site works immediately with sample articles pre-loaded.

## 📁 File Structure

```
football-news-cms/
├── index.html          ← Homepage
├── article.html        ← Single article view
├── category.html       ← Category / search page
├── css/styles.css      ← All styles
├── js/
│   ├── api.js          ← Storage, auth, utilities
│   ├── app.js          ← Homepage logic
│   └── article.js      ← Article page logic
└── admin/
    ├── index.html      ← Admin login
    ├── dashboard.html  ← Article management
    └── editor.html     ← Article editor (Quill + Word import)
```

## 🔐 Admin CMS

1. Go to `admin/index.html`
2. Enter password: **kickoff2024** (change in `js/api.js` → `CONFIG.adminPassword`)
3. Dashboard shows all articles with edit/delete
4. Click **New Article** to open the editor

### Editor Features
- **Rich text editor** (Quill.js) — bold, italic, headings, blockquotes, lists, links
- **Image upload** — drag & drop or click to upload; or paste a URL
- **Word document import** — upload any `.docx` file and the text imports automatically
- **Category, tags, date, author** fields
- **Publish** or **Save as Draft**

## 🌐 Deploying to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up / log in (free)
3. Click **Add New Project**
4. Drag & drop the `football-news-cms` folder
5. Click **Deploy** — your site is live in ~30 seconds!

## 🌐 Deploying to Netlify

1. Go to [netlify.com](https://netlify.com)
2. Sign up / log in (free)  
3. Drag & drop the `football-news-cms` folder onto the deploy area
4. Site is live within seconds!

## ✏️ Customizations

| What to change | Where |
|---|---|
| Admin password | `js/api.js` → `CONFIG.adminPassword` |
| Site name | `js/api.js` → `CONFIG.siteName` |
| Nav categories | `index.html` `.nav-links` section |
| Colors/fonts | `css/styles.css` `:root` variables |
| Social links | `index.html` footer section |

## 📸 To add Cloudinary image hosting (optional)

1. Sign up free at [cloudinary.com](https://cloudinary.com)
2. Create an unsigned upload preset
3. In `js/api.js`, set:
   ```js
   useCloudinary: true,
   cloudName: 'your-cloud-name',
   uploadPreset: 'your-preset-name'
   ```

## 📝 Notes

- **Storage**: Articles are stored in browser `localStorage`. This is perfect for a single-user CMS. Each browser/device has its own copy. For multi-device sync, add JSONBin.io (see api.js comments).
- **Word Import**: Works with `.docx` files (standard Word format). PDF is not supported.
- No backend needed. No database needed. Pure HTML/CSS/JS.
