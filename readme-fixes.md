# Portfolio — bug fixes

Your design and content are unchanged. The fixes below were applied to
`index.html`, `style.css`, `neon.css`, `script.js` and `neon.js`.

## Crashes / broken behaviour
- `script.js` crashed immediately if the GSAP, ScrollTrigger or Lenis CDN
  was blocked/offline, and the inline `lucide.createIcons()` threw if the
  Lucide CDN failed. Every library is now optional and guarded; navigation,
  content and the contact form work with no CDNs at all.
- Lucide was loaded as `@latest` (unpinned — a future release could break
  every icon). It is now pinned, and the deprecated `code-2` icon name was
  replaced with `code-xml`.
- Scripts in `<head>` were render-blocking. They now use `defer` and run in
  order after parsing.
- The custom cursor outline was offset from the pointer (GSAP overwrote the
  CSS centring transform). The cursor is now transform-centred, hidden until
  the mouse first moves, hidden when the mouse leaves the window, and only
  enabled for precise pointers.
- GSAP reveal animations left inline transforms that overrode card hover
  lift/tilt. Inline styles are cleared when each reveal finishes, reveals run
  once instead of reversing/flickering, and card tilt uses `quickTo` instead
  of piling up a new tween on every mousemove.
- Anchor clicks now update the URL hash and move focus to the section;
  the active nav item is tracked with IntersectionObserver (works even
  without GSAP) and exposes `aria-current`.

## Layout / mobile
- The bottom nav dock overflowed on tablet and phone widths. It is now
  capped to the viewport, scrolls horizontally if needed, respects the
  iPhone safe-area, and its icon-only mobile links have accessible names.
- The projects grid (`minmax(320px, 1fr)`) overflowed small phones; it now
  uses `minmax(min(320px, 100%), 1fr)`, with tighter mobile padding.
- The fixed nav dock could cover the footer and hero buttons; bottom
  clearance was added. Hero height uses `100svh` for mobile browsers.
- The education timeline line stopped short instead of stretching the full
  height of each item. Card gradient overlays no longer sit above card text.
- `.contact-info h3` never matched the `<h2>` in the HTML, so the contact
  heading was unstyled. Fixed.
- The button entrance animation also applied to the contact form's Send
  button; it is now hero-only. The button ripple is clipped to the button
  and centred for keyboard activation.

## Performance / battery
- The particle canvas ran even on mobile (where it is `display:none`) and
  in background tabs. It now runs only above 768px, pauses when the tab is
  hidden, scales particle count to the viewport, is device-pixel-ratio
  aware, and the mouse trail no longer evicts ambient particles.
- The mouse glow used `left/top` (layout thrash); it now uses transforms
  and stops animating when it catches up with the pointer.
- Fonts were loaded via CSS `@import`; they now load with preconnect +
  stylesheet link. Dead code removed (unused timeline animation, missing
  `#neon-shimmer` element, duplicate GSAP card-glow that fought CSS hover).

## Accessibility / polish
- `prefers-reduced-motion` is respected across CSS and JS (no smooth
  scrolling, particles, cursor or looping animations).
- Contact form fields have real labels and `autocomplete`; social and nav
  links have accessible names; decorative layers are `aria-hidden`;
  a skip link, `<main>` landmark and visible focus outlines were added.
- External links use `rel="noopener noreferrer"`.
- Added meta description, theme colour and an inline SVG favicon
  (no more favicon 404). The profile image has dimensions (no layout
  shift), lazy loading, and an `onerror` fallback that cannot loop.
- The résumé file was renamed from `ujwalresume (2).pdf` to
  `Ujwal_More_Resume.pdf` (spaces/parentheses in filenames break some
  hosts and download links); the Download CV link was updated to match.
- Footer year updates automatically.

## Not changed
- Your Formspree form endpoint, project links, phone, email and all copy.
  Double-check the Formspree form ID is yours and activated, since form
  submissions go to whichever account owns that ID.

## v2 — iPhone Safari crash ("A problem repeatedly occurred")
That Safari message means WebKit killed the tab, almost always from
compositing memory: this design stacked ~15 `backdrop-filter` blurs over
fixed, animated, heavily blurred background layers, plus infinite
drop-shadow filter animations. Desktop handles it; iPhone Safari does not.

On touch devices / widths up to 820px the site now uses a "lite" mode
(same colours and layout):
- all `backdrop-filter` blur removed; cards/nav use near-opaque
  backgrounds instead of live glass blur
- fixed noise-grain layer, aurora blur/motion, hero glow blur and
  profile glow removed or made static
- infinite glow/shimmer/pulse filter animations stopped
- flat project cards (no permanent 3D layers)
- Lenis smooth scrolling disabled on touch devices (native iOS
  scrolling, no permanent animation-frame loop)
- CSS/JS links carry `?v=2` so Safari fetches the fixed files instead
  of a cached copy after redeploying

## v3 — share preview, optimised photo, calmer neon, status line
- Added a 1200x630 social-share preview image (`images/og-image.jpg`)
  with Open Graph + Twitter card meta tags, so LinkedIn/WhatsApp show a
  proper card when the site link is shared. Canonical/OG URLs currently
  point at theujwalmore.netlify.app — update them if a custom domain is
  connected later. Note: LinkedIn/WhatsApp cache previews, so an old
  share may keep the old (blank) preview for a while.
- Profile photo optimised: square crop served as WebP (92 KB -> 19 KB)
  with a smaller progressive JPEG fallback (34 KB). The original
  full-size `profile.jpg` is no longer shipped in the zip.
- Desktop neon toned down: particles, streaks, orbs, aurora, grain and
  mouse glow are fainter; heading/name glow animations are slower and
  softer; card hover glow reduced. Content now stands out first.
- Added a hero status line: "Currently learning advanced web
  development · Looking for internship, job or freelance work".

## v4 — LinkedIn projects, drone photos and certificates
Extracted from Ujwal's LinkedIn profile (read-only, with his sign-in):
- LinkedIn has no Projects section on the profile, so the website's
  existing projects and live links were kept as they are.
- Drone project found in a LinkedIn post: Pluto Nano Drone (Drona
  Aviation) build/calibration/flight-test workshop. Added as a featured
  project card with all five post photos (optimised WebP, tap to view
  full size). The post has no external live link.
- All 13 Licenses & Certifications added as a new Certificates section
  (with nav item), sorted newest first, including the two credential
  links LinkedIn records (Cisco/Credly and IJRPR paper PDF) and the two
  credential IDs shown. No certificate photos are attached on LinkedIn,
  so certificate cards use an award icon instead of an image.

## v5 — Curated certificates, new projects, real images
- Certificates reduced to five, ordered by future importance:
  Introduction to Cybersecurity (Cisco), India Semiconductor Mission
  (Intel), Research Paper Publication (IJRPR), Poster Presentation,
  MS-CIT. Each has a certificate image; the IJRPR one is the real
  certificate photo Ujwal uploaded, the others are designed cards
  (LinkedIn has no certificate photos attached).
- Drone project reduced to two photos: drone with phone, drone with laptop.
- Removed Dream House Buyer and Certificate Generator projects.
- Added SasteFollowers (sastefollowers.netlify.app) and UMovies
  (umoviee.netlify.app) with homepage images captured from the live
  sites and captions written from the sites themselves.
- Added IT Department Newsletter project (GP Jalgaon, Jan–Apr 2024)
  with all four pages Ujwal uploaded; tap a page to read full size.
- Agriculture Robot card now shows Ujwal's uploaded photo and notes
  the IJRPR research-paper publication.

## v6 — Real certificate photos, images fully visible
- Replaced designed certificate cards with Ujwal's real uploaded
  certificate photos: Cisco Cybersecurity, Intel India Semiconductor
  Mission (Nov 2026), Poster Presentation and MS-CIT. All five
  certificates now show the real document.
- All project, drone, newsletter and certificate images use
  object-fit: contain, so every image is fully visible with no
  cropping; tap any image to view it full size.

## v7 — Website image on every project
- Captured homepage images from the live College Canteen, Resume
  Builder, Portfolio Showcase, AI ChatBot and Study Hub sites, so
  every project card now has a proper website/photo image like
  SasteFollowers and UMovies, fully visible (no cropping).
- Rewrote the AI ChatBot description from prompt-style wording.

## v8 — AARAM hostel project + drone certificate
- Added AARAM — Hostel Hosting project (hostel-hosting.netlify.app)
  with caption and a designed card image from the site's branding
  (the site's hero renders at low opacity, so a screenshot/PDF
  capture came out blank).
- Added Drone Development and Computing Networks certificate
  (Matoshri Institute of Technology, Wecan Education, Dalvik Inovex,
  Oct 2026) with Ujwal's real certificate photo, third in the
  certificates order.

## v9 — Professional copy + full feature set
- AARAM card now uses a real capture of the live website (welcome
  screen with building photo), replacing the generated graphic.
- Professional English copy throughout (hero, about, experience,
  projects, education, certificates, contact, footer).
- Project detail popup (bigger image, features, tech, live link),
  project filters, hero typing animation, animated counters,
  grouped skills with icons, theme colour switcher
  (purple/cyan/green/orange, remembered), scroll progress bar,
  back-to-top, copy-email + WhatsApp buttons, contact form sends
  in-page with success message, resume preview popup, Services,
  Testimonials and FAQ sections, "Ask about Ujwal" assistant,
  toast notifications, keyboard/Escape support.

## v10 — Removed Services/Testimonials/FAQ
- Removed the Services, What People Say and FAQ sections at
  Ujwal's request; chatbot service answer updated accordingly.

## v11 — Dark/white toggle, footer, loading fixes
- Dark/light (white) theme toggle beside the colour switcher,
  remembered across visits, applied before first paint (no flash).
- Rich footer: brand, status, Explore links, featured projects,
  contact and social links, back-to-top.
- Extra chatbot questions (education, certificates, experience,
  drone, location, resume chips; drone/robot/newsletter/social/
  language answers).
- Loading/error hardening: CDN preconnects, font display swap,
  broken-image fallback, separate features.css/features.js files.
- Zip contains separate files: index.html, style.css, neon.css,
  features.css, script.js, neon.js, features.js, images/,
  Ujwal_More_Resume.pdf, README-FIXES.md.

## v12 — Colour dots removed
- Removed the purple/cyan/green/orange colour switcher at Ujwal's
  request; the dark/white toggle remains.

## v13 — Theme toggle removed, chatbot moved
- Removed the dark/white theme toggle completely at Ujwal's
  request (site stays in its dark theme).
- Moved the "Ask about Ujwal" chatbot button up so it sits above
  the bottom navigation bar instead of overlapping it;
  back-to-top moved above the chatbot.
