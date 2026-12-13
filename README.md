# Swastik Jain & Co. — Website v3
### Conversion-Optimised · Firebase Backend · Secret Admin Panel

---

## Files in This Package

| File | Purpose |
|---|---|
| `index.html` | Home page — AIDA/PAS conversion framework |
| `about.html` | About page — dynamic bio + photo from Firebase |
| `services.html` | 9 services with outcome-based descriptions + modals |
| `articles.html` | Public articles listing (loads from Firestore) |
| `article.html` | Single article reader |
| `careers.html` | Open positions + resume upload (Formspree) |
| `contact.html` | Enquiry form + WhatsApp CTA + Google Maps |
| `admin.html` | 🔐 Admin Panel (Firebase sign-in) |
| `style.css` | All styles (Grant Thornton-inspired palette) |
| `app.js` | Firebase logic — articles, about, photo upload |

---

## STEP 1 — Firebase Setup (Already Configured)

Your Firebase project (`website-6bcb7`) is already embedded in `app.js`. You need to enable **Firebase Storage** to allow profile photo uploads.

### Enable Firebase Storage
1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Select project **website-6bcb7**
3. Left sidebar → **Build** → **Storage**
4. Click **Get Started** → choose a region → **Done**
5. Go to **Rules** tab and set:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

> ⚠️ For production, tighten write rules with Firebase Auth. For a simple personal site, the above is fine.

### Firestore Rules (for About data)
In Firebase Console → **Firestore Database** → **Rules**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

---

## STEP 2 — Upload to Netlify (Free Hosting)

1. Go to **[netlify.com/drop](https://netlify.com/drop)**
2. Drag the entire `swastik-jain-co-v3` folder onto the page
3. Wait ~30 seconds — your site is live!
4. Optionally: connect a custom domain (e.g., `swastikjainco.com`) in Netlify settings

**After this one upload — you never need to re-upload for articles, photos, or About changes.**

---

## STEP 3 — Access Admin Panel

1. Open: `https://yoursite.netlify.app/admin.html`
2. Sign in with the admin email and password set up in Firebase Authentication
   (Firebase console → Authentication → Users). No password is kept in this code.
3. Forgot it? Use **Forgot password?** on the sign-in screen to get a reset email.

> The admin URL is not linked anywhere on the public site. Keep it private.

---

## Admin Panel — 5 Tabs Explained

### 📝 Articles Tab
- See all published articles and drafts in a table
- Click **+ New Article** to open the rich text editor
- Format with Bold, Italic, H2, H3, bullet lists, etc.
- Save as **Published** (visible to public) or **Draft** (hidden)
- Click **Edit** on any row to update an existing article
- Toggle publish/unpublish without deleting
- Click **Delete Article** to permanently remove

### 👤 About & Profile Tab
- Edit your **CA name**, **firm name**, **bio text**, and **firm overview**
- Uses simple HTML — wrap paragraphs in `<p>...</p>` tags
- Click **Save About Page** — changes appear on the public About page instantly
- No re-uploading required — stored in Firestore

### 📷 Profile Photo Tab
- Upload your professional headshot (JPG/PNG, max 5MB)
- Drag & drop or click to select
- Preview before uploading
- Click **Upload & Save Photo** — photo appears on:
  - About page (profile circle)
  - Homepage (Why Choose Us section)
  - Navigation bar logo
- Upload as many times as you want — the new photo replaces the old one

### 📎 Resume Inbox Tab
- Explains how to access career applications
- All resumes go to `caswastikjain11@gmail.com` via Formspree
- View all submissions at [formspree.io/forms](https://formspree.io/forms)
- Optionally connect Formspree to Google Sheets for a live applicant tracker

### ⚙ Settings Tab
- Shows who is signed in and sends a password reset email
- Firebase and Formspree configuration notes

---

## How Articles Work (No Re-uploading Ever)

```
Admin Panel (admin.html)
       ↓  writes to
Firebase Firestore
       ↓  reads from
Public website (articles.html, index.html, article.html)
```

Articles load dynamically from Firestore every time a visitor opens a page. No deployment needed.

---

## How Profile Photo Works

```
Admin Panel → Upload button
       ↓  stores in
Firebase Storage (profile/photo.jpg)
       ↓  served via CDN to
About page · Homepage · Nav bar
```

Photo updates appear everywhere within seconds of uploading.

---

## How About Page Works

```
Admin Panel → About & Profile tab → Save
       ↓  writes to
Firestore (site/about document)
       ↓  loaded dynamically on
about.html
```

---

## SEO — Recommended Keywords

The site is already optimised for:
- `CA in Indore`
- `Chartered Accountant Indore`
- `GST consultant Indore`
- `income tax advisor Indore`
- `tax consultant Madhya Pradesh`
- `Virtual CFO Indore`
- `tax litigation Indore`

### 5 Recommended Blog Topics for Organic Traffic

1. **"How to Reply to a GST Notice: A Step-by-Step Guide"**
2. **"Income Tax Slabs 2025-26: What Has Changed and What It Means for You"**
3. **"What is Presumptive Taxation Under Section 44AD? (For Freelancers & Small Businesses)"**
4. **"How to Check Your GSTR-2B and Why It Matters for Your ITC Claims"**
5. **"New vs Old Tax Regime: Which One Should You Choose in 2025?"**

---

## WhatsApp Integration

The site has WhatsApp integration on every page:
- Floating green WhatsApp button (bottom right)
- WhatsApp CTA buttons in Hero, contact form, footer, and CTA sections
- Pre-filled message: "Hello, I would like to inquire about your services."
- Number: +91 79996 64769

---

## Design Notes

- **Palette:** Deep Navy (#0f1535) + Violet (#5b35a0) + Gold (#c8943a)
- **Fonts:** Playfair Display (headings) + Plus Jakarta Sans (body)
- **Framework:** AIDA + PAS conversion copywriting on homepage
- **ICAI Compliant:** No testimonials presented as real endorsements, no promotional superlatives, mandatory disclaimers on all pages
- **Mobile-first responsive** across all breakpoints

---

## Contact & Support

For questions: caswastikjain11@gmail.com | +91 79996 64769
