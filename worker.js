/**
 * AI WEBSITE GENERATOR
 *
 * Dynamic website generation using Cloudflare Workers,
 * Workers KV, R2 Object Storage and n8n.
 *
 * Required Cloudflare bindings:
 *
 * PITCHES:
 *   Your own Workers KV namespace for storing website data.
 *
 * ASSETS:
 *   Your own R2 bucket for images and animation assets.
 *
 * API_SECRET:
 *   Your own secret token for authenticating API requests.
 *   Never store the actual secret in this source file.
 *
 * API endpoint:
 *   POST /api/create
 *
 * Generated website:
 *   GET /{company-slug}
 *
 * Author: Fynn Jansen
 */

// ============================================
// HILFSFUNKTIONEN
// ============================================

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

function createSlug(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function safeImageUrl(value) {
  const url = String(value || "").trim();

  if (/^https:\/\//i.test(url)) return url;
  if (/^\/assets\/[a-zA-Z0-9._-]+$/.test(url)) return url;

  return "";
}

function getHours(value) {
  if (value == null || value === "") return [];

  const result = [];

  const days = {
    mo: "Mo", montag: "Montag",
    di: "Di", dienstag: "Dienstag",
    mi: "Mi", mittwoch: "Mittwoch",
    do: "Do", donnerstag: "Donnerstag",
    fr: "Fr", freitag: "Freitag",
    sa: "Sa", samstag: "Samstag",
    so: "So", sonntag: "Sonntag"
  };

  const dayWord =
    "(?:Montag|Dienstag|Mittwoch|Donnerstag|" +
    "Freitag|Samstag|Sonntag|Mo|Di|Mi|Do|Fr|Sa|So)";

  const dayRegex = new RegExp(
    "^\\s*(" + dayWord +
    "(?:\\s*[-–—]\\s*" + dayWord + ")?)" +
    "\\s*:?[\\s]*(.*)$",
    "i"
  );

  function add(day, hours) {
    if (day == null || hours == null) return;

    let dayText = String(day).trim();
    let hoursText = String(hours).trim();

    const broken = dayText.match(
      /^(.*?\D)\s+([01]?\d|2[0-3])$/
    );

    if (
      broken &&
      /^(?:[0-5]\d)\s*[-–—]/.test(hoursText)
    ) {
      dayText = broken[1].trim();
      hoursText = broken[2] + ":" + hoursText;
    }

    const match = dayText.match(dayRegex);

    if (!match || match[2].trim()) return;

    const normalizedDay = match[1]
      .split(/\s*[-–—]\s*/)
      .map(d => days[d.toLowerCase()] || d)
      .join("–");

    if (/^(geschlossen|closed|ruhetag)$/i.test(hoursText)) {
      result.push([normalizedDay, "Geschlossen"]);
      return;
    }

    const times = hoursText.match(
      /(?:[01]?\d|2[0-3]):[0-5]\d/g
    );

    if (!times || times.length < 2 || times.length % 2) {
      return;
    }

    const formatted = [];

    for (let i = 0; i < times.length; i += 2) {
      formatted.push(
        times[i].padStart(5, "0") +
        "–" +
        times[i + 1].padStart(5, "0")
      );
    }

    result.push([normalizedDay, formatted.join(", ")]);
  }

  function parse(input) {
    if (input == null) return;

    if (Array.isArray(input)) {
      for (const item of input) {
        if (Array.isArray(item)) {
          add(item[0], item[1]);
        } else if (item && typeof item === "object") {
          add(
            item.day ?? item.tag ?? item.weekday,
            item.time ?? item.hours ?? item.openingHours
          );
        } else {
          parse(item);
        }
      }

      return;
    }

    if (typeof input === "object") {
      for (const [day, hours] of Object.entries(input)) {
        add(day, hours);
      }

      return;
    }

    const text = String(input).trim();

    if (text.startsWith("[") || text.startsWith("{")) {
      try {
        parse(JSON.parse(text));
        return;
      } catch {}
    }

    for (const part of text.split(/[;\n|]/)) {
      const match = part.trim().match(dayRegex);

      if (match && match[2]) {
        add(match[1], match[2]);
      }
    }
  }

  parse(value);
  return result;
}

// ============================================
// SOCIAL MEDIA
// ============================================

function socialIcons() {
  return `
    <div class="social-icons" aria-label="Social Media">

      <span class="social-icon" title="Instagram">
        <svg viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="1.8"
          stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5"/>
          <circle cx="12" cy="12" r="4"/>
          <circle cx="17.5" cy="6.5" r="1"
            fill="currentColor" stroke="none"/>
        </svg>
      </span>

      <span class="social-icon" title="TikTok">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M16.7 2c.3 2.5 1.7 4 4.3 4.2v3.7a9.5 9.5 0 0 1-4.3-1.1v6.7a6.5 6.5 0 1 1-6.5-6.5c.4 0 .8 0 1.2.1v3.8a2.8 2.8 0 1 0 1.6 2.6V2h3.7Z"/>
        </svg>
      </span>

      <span class="social-icon" title="Facebook">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.99h-2.33v6.99A10 10 0 0 0 22 12Z"/>
        </svg>
      </span>

    </div>
  `;
}

// ============================================
// WEBSITE GENERIEREN
// ============================================

function renderPage(data) {
  const rawName = String(data.name || "Unternehmen");

  const name = escapeHtml(rawName);
  const category = escapeHtml(data.category || "Friseursalon");
  const address = escapeHtml(data.address || "");

  const headline = escapeHtml(
    data.headline || data.name || "Willkommen"
  );

  const subheadline = escapeHtml(
    data.subheadline ||
    data.description ||
    "Entdecke diesen Friseursalon."
  );

  const aboutTitle = escapeHtml(
    data.aboutTitle ||
    "Willkommen in unserem Salon."
  );

  const aboutText = escapeHtml(
    data.aboutText ||
    data.description ||
    "Entdecke diesen Friseursalon."
  );

  const rating = escapeHtml(data.rating ?? "–");
  const reviewCount = escapeHtml(data.reviewCount ?? "–");

  const mapsUrl =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(data.address || data.name || "");

  const parsedHours = getHours(
    data.openingHours ?? data.hours
  );

  const hoursHtml = parsedHours.length
    ? parsedHours.map(([day, time]) => `
      <div class="hours-row">
        <span>${escapeHtml(day)}</span>
        <strong>${escapeHtml(time)}</strong>
      </div>
    `).join("")
    : `<p>Öffnungszeiten bitte direkt beim Unternehmen erfragen.</p>`;

  const heroImage =
    "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1300&q=85";

  // ========================================
  // NEU: SALONBEZOGENE INFOKARTEN
  // ========================================

  const customSalonText = String(data.salonText || "").trim();

const normalizeText = value =>
  String(value || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const introText = normalizeText(
  data.aboutText || data.description
);

const isDuplicate = customSalonText && introText && (
  introText.includes(normalizeText(customSalonText)) ||
  normalizeText(customSalonText).includes(introText)
);

const shortDescription = escapeHtml(
  customSalonText && !isDuplicate
    ? customSalonText
    : "Lerne die Menschen hinter " + rawName +
      " kennen und entdecke, wer deinen nächsten Look gestalten könnte."
);

  const visitAddress =
    address || "Standort und Anfahrt ansehen";

  const phone = String(data.phone || "").trim();

  const phoneText = phone
    ? escapeHtml(phone)
    : "Öffnungszeiten & Anfahrt";

  const featurePhoto1 =
    "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=85";

  const featurePhoto2 =
    "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=900&q=85";

  const featurePhoto3 =
    "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=85";

  const aboutSection = `
    <section class="section about-section" id="konzept">

      <div class="reveal">
        <div class="eyebrow">Über uns</div>

        <h2>${aboutTitle}</h2>

        <p class="intro">${aboutText}</p>
      </div>

      <div class="feature-grid">

        <article class="feature reveal">

          <div class="feature-photo">
            <img
              src="${featurePhoto1}"
              loading="lazy"
              alt="Symbolbild: professionelle Haarpflege und Styling">
          </div>

          <div class="feature-content">
            <span class="feature-kicker">
              01 / Der Salon
            </span>

            <h3>Ein Ort für deinen Look</h3>

            <p>${shortDescription}</p>

            <a class="feature-link" href="#team">
              Team entdecken →
            </a>
          </div>

        </article>

        <article class="feature reveal">

          <div class="feature-photo">
            <img
              src="${featurePhoto2}"
              loading="lazy"
              alt="Symbolbild: moderner Friseursalon">
          </div>

          <div class="feature-content">
            <span class="feature-kicker">
              02 / Inspiration
            </span>

            <h3>Styles & Möglichkeiten</h3>

            <p>
              Entdecke die Designbeispiele,
              lass dich inspirieren und erfahre
              mehr über mögliche Leistungen.
            </p>

            <a class="feature-link" href="#preise">
              Leistungen ansehen →
            </a>
          </div>

        </article>

        <article class="feature reveal">

          <div class="feature-photo">
            <img
              src="${featurePhoto3}"
              loading="lazy"
              alt="Symbolbild: heller Friseursalon">
          </div>

          <div class="feature-content">
            <span class="feature-kicker">
              03 / Dein Besuch
            </span>

            <h3>Wir sind hier zu finden</h3>

            <p>${visitAddress}</p>

            <p>${phoneText}</p>

            <a class="feature-link" href="#besuch">
              Anfahrt & Öffnungszeiten →
            </a>
          </div>

        </article>

      </div>

    </section>
  `;

  // ========================================
  // PREISE
  // ========================================

  const priceItems = [
    {
      number: "01",
      title: "Damenhaarschnitt",
      description: "Beratung, Schnitt & Styling"
    },
    {
      number: "02",
      title: "Herrenhaarschnitt",
      description: "Individueller Schnitt & Finish"
    },
    {
      number: "03",
      title: "Farbe & Strähnen",
      description: "Farbtechniken nach Beratung"
    },
    {
      number: "04",
      title: "Styling & Pflege",
      description: "Pflege und Styling nach Wunsch"
    }
  ];

  const pricesHtml = priceItems.map(item => `
    <article class="price-item reveal">
      <span class="price-number">${item.number}</span>

      <div class="price-description">
        <h3>${item.title}</h3>
        <p>${item.description}</p>
      </div>

      <strong class="price-value">
        Preis auf Anfrage
      </strong>
    </article>
  `).join("");

  const pricesSection = `
    <section class="section prices-section" id="preise">

      <div class="prices-heading reveal">
        <div class="eyebrow">Leistungen & Preise</div>

        <h2>Dein Look. Deine Wahl.</h2>

        <p class="intro">
          Ein erster Einblick in mögliche Angebote.
          Leistungen und Preise können individuell
          mit dem Salon abgestimmt werden.
        </p>
      </div>

      <div class="prices-list">
        ${pricesHtml}
      </div>

      <p class="prices-note">
        Unverbindliches Designbeispiel.
        Die aufgeführten Leistungen und Preise
        wurden nicht vom Salon bestätigt.
      </p>

    </section>
  `;

  // ========================================
  // TEAM
  // ========================================

  const teamSection = `
    <section class="team-section" id="team">

      <div class="team-heading reveal">
        <div class="eyebrow">Die Menschen dahinter</div>

        <h2>Das Team.</h2>

        <p>
          Hinter jedem guten Haarschnitt stehen Menschen
          mit Leidenschaft für ihr Handwerk.
          Hier könnte sich das Team des Salons
          persönlich vorstellen.
        </p>
      </div>

      <div class="team-grid">

        <article class="team-card reveal">
          <div class="team-photo">
            <img
              loading="lazy"
              src="/assets/team-01.png"
              alt="Beispielfoto für die Salonleitung">
          </div>

          <h3>Teammitglied 01</h3>
          <p>Salonleitung</p>
        </article>

        <article class="team-card reveal">
          <div class="team-photo">
            <img
              loading="lazy"
              src="/assets/team-02.png"
              alt="Beispielfoto für eine Stylistin">
          </div>

          <h3>Teammitglied 02</h3>
          <p>Stylistin</p>
        </article>

        <article class="team-card reveal">
          <div class="team-photo">
            <img
              loading="lazy"
              src="/assets/team-03.png"
              alt="Beispielfoto für einen Barber">
          </div>

          <h3>Teammitglied 03</h3>
          <p>Barber / Stylist</p>
        </article>

      </div>

      <p class="team-placeholder-note">
        Beispielhafte Darstellung – Fotos, Namen und Positionen
        können individuell ergänzt werden.
        Die abgebildeten Personen sind keine bestätigten
        Mitarbeiter des Unternehmens.
      </p>

    </section>
  `;

  // ========================================
  // HAARTRANSFORMATION
  // ========================================

  const transformationSection = `
    <section class="hair-showcase" id="transformation">

      <div class="hair-showcase-inner">

        <div class="hair-animation-heading">
          <div class="eyebrow">
            Designbeispiel · Hair Transformation
          </div>

          <h2>Ein Look. Neue Möglichkeiten.</h2>

          <p>
            Erlebe, wie aus natürlichem Haar
            ein moderner Salon-Look wird.
          </p>
        </div>

        <div class="hair-showcase-visual">
          <canvas
            id="hair-showcase-canvas"
            role="img"
            aria-label="Animierte Haartransformation in 18 Schritten">
          </canvas>
        </div>

        <div class="hair-showcase-controls">

          <div class="hair-showcase-labels">
            <span>VORHER</span>
            <span id="hair-frame-label">01 / 18</span>
            <span>NACHHER</span>
          </div>

          <input
            type="range"
            id="hair-slider"
            min="0"
            max="17"
            step="0.01"
            value="0"
            aria-label="Haartransformation steuern">

          <button
            type="button"
            class="hair-replay-button"
            id="hair-replay"
            disabled>
            ↻ &nbsp; Erneut abspielen
          </button>

          <p
            id="hair-load-status"
            class="hair-load-status"
            role="status"
            hidden>
          </p>

          <p class="hair-showcase-note">
            Unverbindliches Designbeispiel ·
            Keine tatsächliche Arbeit des Salons
          </p>

        </div>
      </div>
    </section>
  `;

  // ========================================
  // GALERIE
  // ========================================

  const defaultGallery = [
    {
      src: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=1200&q=85",
      label: "Haarschnitt"
    },
    {
      src: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=85",
      label: "Salon"
    },
    {
      src: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85",
      label: "Salon-Atmosphäre"
    },
    {
      src: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=85",
      label: "Styling"
    },
    {
      src: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1200&q=85",
      label: "Barber"
    },
    {
      src: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=1200&q=85",
      label: "Beauty & Pflege"
    }
  ];

  let galleryItems = defaultGallery;

  if (Array.isArray(data.galleryImages)) {
    const customImages = data.galleryImages
      .map((entry, index) => {
        const isObject =
          entry !== null &&
          typeof entry === "object" &&
          !Array.isArray(entry);

        const src = safeImageUrl(
          isObject ? entry.src : entry
        );

        const label = isObject
          ? String(entry.label || `Galeriebild ${index + 1}`)
          : `Galeriebild ${index + 1}`;

        return { src, label };
      })
      .filter(item => item.src);

    if (customImages.length) {
      galleryItems = customImages.slice(0, 12);
    }
  }

  const galleryGridHtml = galleryItems.map((item, index) => `
    <button
      type="button"
      class="gallery-tile reveal"
      data-gallery-index="${index}"
      aria-label="${escapeHtml(item.label)} vergrößern">

      <img
        src="${escapeHtml(item.src)}"
        alt="${escapeHtml(item.label)} – Designbeispiel"
        loading="lazy">

      <span class="gallery-tile-overlay">
        <span class="gallery-tile-label">
          ${escapeHtml(item.label)}
        </span>

        <span class="gallery-zoom" aria-hidden="true">
          ↗
        </span>
      </span>
    </button>
  `).join("");

  const galleryJson = JSON.stringify(galleryItems)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");

  const gallerySection = `
    <section class="section gallery-section" id="eindruecke">

      <div class="gallery-heading reveal">
        <div>
          <div class="eyebrow">Inspiration & Einblicke</div>
          <h2>Unsere Galerie.</h2>
        </div>

        <p>
          Einblicke in die visuelle Welt eines
          modernen Friseursalons.
        </p>
      </div>

      <div class="gallery-grid">
        ${galleryGridHtml}
      </div>

      <p class="gallery-disclaimer">
        Designbeispiel mit Symbolbildern.
        Keine bestätigten Aufnahmen oder Arbeiten von ${name}.
      </p>

    </section>

    <div
      class="gallery-lightbox"
      id="gallery-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Bildergalerie"
      aria-hidden="true"
      hidden>

      <button
        type="button"
        class="lightbox-close"
        id="lightbox-close"
        aria-label="Galerie schließen">
        &times;
      </button>

      <button
        type="button"
        class="lightbox-arrow lightbox-prev"
        id="lightbox-prev"
        aria-label="Vorheriges Bild">
        &#10094;
      </button>

      <div class="lightbox-content">
        <img
          id="lightbox-image"
          alt=""
          draggable="false">

        <div class="lightbox-bottom">
          <span id="lightbox-caption"></span>
          <span id="lightbox-counter"></span>
        </div>
      </div>

      <button
        type="button"
        class="lightbox-arrow lightbox-next"
        id="lightbox-next"
        aria-label="Nächstes Bild">
        &#10095;
      </button>

    </div>

    <script type="application/json" id="gallery-data">${galleryJson}</script>
  `;

  // ========================================
  // HTML
  // ========================================

  return `<!DOCTYPE html>
<html lang="de">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>${name} | Website-Konzept</title>

  <style>
    :root {
      --ink: #1e2927;
      --paper: #faf9f6;
      --muted: #63716b;
      --accent: #a77657;
      --line: #e3e6e0;
    }

    * {
      box-sizing: border-box;
    }

    html {
      scroll-behavior: smooth;
      scroll-padding-top: 90px;
    }

    body {
      margin: 0;
      background: var(--paper);
      color: var(--ink);
      font-family: Arial, Helvetica, sans-serif;
      line-height: 1.6;
    }

    a {
      color: inherit;
    }

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    /* HEADER */

    .notice {
      padding: 9px 18px;
      text-align: center;
      background: #ecf0e9;
      font-size: .76rem;
      color: #475b51;
    }

    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px clamp(20px, 6vw, 90px);
      background: rgba(250,249,246,.97);
      position: sticky;
      top: 0;
      z-index: 20;
      border-bottom: 1px solid var(--line);
      gap: 20px;
    }

    .brand {
      font-weight: 800;
      letter-spacing: -.04em;
      font-size: 1.35rem;
      text-decoration: none;
    }

    nav {
      display: flex;
      gap: 26px;
      align-items: center;
    }

    nav a {
      text-decoration: none;
      font-size: .9rem;
    }

    nav a:hover {
      color: var(--accent);
    }

    .booking-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 13px 22px;
      background: var(--ink);
      color: white;
      border: 1px solid var(--ink);
      border-radius: 4px;
      font-family: inherit;
      font-size: .9rem;
      font-weight: 600;
      white-space: nowrap;
      cursor: default;
    }

    .booking-button.hero-booking {
      background: var(--accent);
      border-color: var(--accent);
    }

    .eyebrow {
      font-size: .76rem;
      letter-spacing: .16em;
      text-transform: uppercase;
      font-weight: 700;
      color: var(--accent);
    }

    /* HERO */

    .hero {
      display: grid;
      grid-template-columns: 1fr 1fr;
      min-height: 620px;
    }

    .hero-copy {
      padding:
        clamp(55px, 8vw, 125px)
        clamp(22px, 6vw, 95px);

      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .hero h1 {
      font-size: clamp(2.7rem, 4.7vw, 5.5rem);
      line-height: 1.08;
      letter-spacing: -.06em;
      margin: 17px 0 25px;
      font-weight: 700;
      overflow-wrap: break-word;
    }

    .hero p {
      max-width: 470px;
      color: var(--muted);
      font-size: 1.08rem;
    }

    .hero-photo {
      min-height: 480px;
      position: relative;
      overflow: hidden;
    }

    .hero-photo img {
      filter: saturate(.7);
    }

    .photo-label {
      position: absolute;
      bottom: 20px;
      left: 20px;
      background: rgba(255,255,255,.9);
      padding: 7px 12px;
      font-size: .7rem;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      margin-top: 24px;
    }

    .btn {
      display: inline-flex;
      padding: 14px 24px;
      background: var(--ink);
      color: white;
      text-decoration: none;
      border: 1px solid var(--ink);
      border-radius: 3px;
      font-weight: 600;
      font-size: .9rem;
      transition: transform .25s, background .25s;
    }

    .btn:hover {
      transform: translateY(-3px);
      background: #3c4c47;
    }

    .btn.secondary {
      background: transparent;
      color: var(--ink);
    }

    .btn.secondary:hover {
      background: #e9ede7;
    }

    /* ALLGEMEINE SEKTIONEN */

    .section {
      padding:
        clamp(65px, 9vw, 125px)
        clamp(22px, 8vw, 125px);
    }

    .section h2 {
      font-size: clamp(2.1rem, 4vw, 4rem);
      letter-spacing: -.055em;
      line-height: 1.15;
      margin: 12px 0 24px;
    }

    .intro {
      max-width: 720px;
      color: var(--muted);
      font-size: 1.05rem;
    }

    /* ======================================
       NEU: KOMPAKTER ÜBER-UNS-BEREICH
       ====================================== */

    .about-section {
      padding-top: clamp(52px, 6vw, 84px);
      padding-bottom: clamp(52px, 6vw, 84px);
    }

    .about-section .intro {
      max-width: 790px;
      margin-bottom: 0;
    }

    .feature-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
      margin-top: 34px;
    }

    .feature {
      display: flex;
      min-width: 0;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid #e7e5df;
      border-radius: 9px;
      background: #fff;
      box-shadow: 0 7px 25px rgba(30,41,39,.035);
    }

    .feature-photo {
      width: 100%;
      aspect-ratio: 16 / 10;
      overflow: hidden;
      background: #ebe7df;
    }

    .feature-photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform .45s ease;
    }

    .feature:hover .feature-photo img {
      transform: scale(1.04);
    }

    .feature-content {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 10px;
      padding: 23px 23px 25px;
    }

    .feature-kicker {
      color: var(--accent);
      font-size: .75rem;
      letter-spacing: .11em;
      text-transform: uppercase;
      font-weight: 700;
    }

    .feature h3 {
      font-size: clamp(1.2rem, 2vw, 1.55rem);
      letter-spacing: -.03em;
      line-height: 1.2;
      margin: 0;
    }

    .feature p {
      color: var(--muted);
      font-size: .93rem;
      line-height: 1.55;
      margin: 0;
      overflow-wrap: anywhere;
    }

    .feature-link {
      display: inline-flex;
      width: fit-content;
      margin-top: auto;
      padding-top: 12px;
      color: var(--ink);
      font-size: .86rem;
      font-weight: 700;
      text-decoration: none;
      border-bottom: 1px solid var(--accent);
    }

    .feature-link:hover {
      color: var(--accent);
    }

    /* PREISE */

    .prices-section {
      background: #fff;
      scroll-margin-top: 90px;
    }

    .prices-heading {
      max-width: 850px;
    }

    .prices-list {
      margin-top: 46px;
      border-top: 1px solid var(--line);
    }

    .price-item {
      display: grid;
      grid-template-columns: 60px 1fr auto;
      gap: 24px;
      align-items: center;
      padding: 27px 0;
      border-bottom: 1px solid var(--line);
      transition: padding .25s ease;
    }

    .price-item:hover {
      padding-left: 10px;
      padding-right: 10px;
    }

    .price-number {
      color: var(--accent);
      font-size: .8rem;
      font-weight: 700;
    }

    .price-description h3 {
      margin: 0 0 5px;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .price-description p {
      margin: 0;
      color: var(--muted);
      font-size: .92rem;
    }

    .price-value {
      white-space: nowrap;
      font-size: .9rem;
      font-weight: 600;
      color: var(--ink);
    }

    .prices-note {
      margin-top: 25px;
      color: var(--muted);
      font-size: .78rem;
      line-height: 1.7;
    }

    /* TEAM */

    .team-section {
      padding: 85px clamp(22px, 8vw, 125px);
      background: #f0f1ed;
    }

    .team-heading {
      max-width: 680px;
      margin-bottom: 42px;
    }

    .team-heading h2 {
      font-size: clamp(2.2rem, 4vw, 3.8rem);
      line-height: 1.12;
      letter-spacing: -.055em;
      margin: 12px 0 20px;
    }

    .team-heading p {
      color: var(--muted);
      font-size: 1.02rem;
    }

    .team-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 22px;
    }

    .team-card {
      min-width: 0;
    }

    .team-photo {
      aspect-ratio: 3 / 4;
      overflow: hidden;
      border-radius: 5px;
      background: #d9ddd7;
    }

    .team-photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 30%;
      filter: saturate(.8);
      transition: transform .5s ease;
    }

    .team-card:hover .team-photo img {
      transform: scale(1.04);
    }

    .team-card h3 {
      font-size: 1.2rem;
      margin: 16px 0 2px;
    }

    .team-card p {
      color: var(--muted);
      font-size: .9rem;
      margin: 0;
    }

    .team-placeholder-note {
      margin-top: 28px;
      color: #78837d;
      font-size: .78rem;
    }

    /* HAARTRANSFORMATION */

    .hair-showcase {
      background: #171b1a;
      color: white;
      padding: 64px 22px 58px;
    }

    .hair-showcase-inner {
      max-width: 850px;
      margin: 0 auto;
    }

    .hair-animation-heading {
      text-align: center;
      margin-bottom: 27px;
    }

    .hair-animation-heading h2 {
      color: white;
      font-size: clamp(1.8rem, 4vw, 2.8rem);
      letter-spacing: -.04em;
      line-height: 1.15;
      margin: 12px 0;
    }

    .hair-animation-heading p {
      color: #aeb8b2;
      margin: 0;
    }

    .hair-showcase-visual {
      position: relative;
      width: min(100%, 500px);
      aspect-ratio: 1 / 1;
      margin: 0 auto;
      background: #f5f3ee;
      overflow: hidden;
      border: 1px solid #434c48;
      border-radius: 10px;
      box-shadow: 0 20px 45px rgba(0,0,0,.25);
    }

    .hair-showcase-visual canvas {
      display: block;
      width: 100%;
      height: 100%;
    }

    .hair-showcase-controls {
      margin: 22px auto 0;
      max-width: 500px;
    }

    .hair-showcase-labels {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: .74rem;
      letter-spacing: .13em;
      color: #c79b79;
      font-weight: 700;
    }

    .hair-showcase-labels span:nth-child(2) {
      color: #c3cac6;
      letter-spacing: .05em;
    }

    #hair-slider {
      display: block;
      width: 100%;
      margin: 16px 0 0;
      min-height: 28px;
      cursor: pointer;
      accent-color: #c79b79;
      touch-action: pan-y;
    }

    .hair-replay-button {
      display: block;
      margin: 22px auto 0;
      padding: 11px 22px;
      min-height: 44px;
      border-radius: 30px;
      border: 1px solid #c79b79;
      background: transparent;
      color: #f0ceaf;
      font: inherit;
      font-size: .88rem;
      cursor: pointer;
    }

    .hair-replay-button:hover:not(:disabled) {
      background: rgba(199,155,121,.15);
    }

    .hair-replay-button:disabled {
      opacity: .55;
      cursor: wait;
    }

    .hair-load-status {
      text-align: center;
      font-size: .86rem;
      color: #e9b59f;
    }

    .hair-showcase-note {
      text-align: center;
      font-size: .72rem;
      color: #9ba6a0;
      margin: 18px 0 0;
    }

    /* GALERIE */

    .gallery-section {
      background: #faf9f6;
    }

    .gallery-heading {
      display: flex;
      justify-content: space-between;
      align-items: end;
      gap: 30px;
      margin-bottom: 36px;
    }

    .gallery-heading h2 {
      margin-bottom: 0;
    }

    .gallery-heading p {
      max-width: 340px;
      margin: 0 0 7px;
      color: var(--muted);
      font-size: .96rem;
    }

    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0,1fr));
      gap: 16px;
    }

    .gallery-tile {
      position: relative;
      display: block;
      width: 100%;
      aspect-ratio: 4 / 4.4;
      overflow: hidden;
      padding: 0;
      border: none;
      border-radius: 7px;
      background: #e7e7e2;
      cursor: zoom-in;
      text-align: left;
      font: inherit;
    }

    .gallery-tile img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform .55s ease;
    }

    .gallery-tile:hover img {
      transform: scale(1.06);
    }

    .gallery-tile-overlay {
      position: absolute;
      inset: auto 0 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 32px 18px 17px;
      background: linear-gradient(
        transparent,
        rgba(0,0,0,.72)
      );
      color: white;
      pointer-events: none;
    }

    .gallery-tile-label {
      font-size: .9rem;
      font-weight: 600;
    }

    .gallery-zoom {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border: 1px solid rgba(255,255,255,.75);
      border-radius: 50%;
      flex-shrink: 0;
      font-size: 17px;
    }

    .gallery-disclaimer {
      margin: 22px 0 0;
      color: var(--muted);
      font-size: .78rem;
    }

    /* GALERIE LIGHTBOX */

    .gallery-lightbox[hidden] {
      display: none !important;
    }

    .gallery-lightbox {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 20px;
      padding: 70px 65px 30px;
      background: rgba(12,16,15,.97);
      color: white;
      overscroll-behavior: contain;
    }

    .lightbox-content {
      width: min(100%, 1100px);
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    #lightbox-image {
      display: block;
      width: auto;
      height: auto;
      max-width: 100%;
      max-height: calc(100dvh - 155px);
      object-fit: contain;
      border-radius: 5px;
      user-select: none;
      -webkit-user-select: none;
    }

    .lightbox-bottom {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      padding-top: 16px;
      font-size: .85rem;
      color: #d5ddd8;
    }

    .lightbox-close {
      position: absolute;
      top: 16px;
      right: 24px;
      width: 46px;
      height: 46px;
      border: none;
      background: transparent;
      color: white;
      font-size: 37px;
      cursor: pointer;
      z-index: 2;
    }

    .lightbox-arrow {
      width: 46px;
      height: 46px;
      flex-shrink: 0;
      border: 1px solid rgba(255,255,255,.35);
      background: rgba(255,255,255,.07);
      color: white;
      border-radius: 50%;
      font-size: 23px;
      cursor: pointer;
    }

    .lightbox-arrow:hover,
    .lightbox-close:hover {
      background: rgba(255,255,255,.16);
    }

    .gallery-tile:focus-visible,
    .lightbox-close:focus-visible,
    .lightbox-arrow:focus-visible {
      outline: 3px solid #c79b79;
      outline-offset: 4px;
    }

    body.gallery-open {
      overflow: hidden;
    }

    /* STANDORT */

    .visit {
      background: #edf0eb;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 70px;
    }

    .hours-row {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      padding: 12px 0;
      border-bottom: 1px solid #cdd6ce;
      font-size: .92rem;
    }

    .hours-row strong {
      font-weight: 600;
      text-align: right;
    }

    .rating {
      font-size: .9rem;
      color: var(--muted);
      margin-top: 22px;
    }

    /* FOOTER */

    footer {
      padding: 34px clamp(22px, 8vw, 125px);
      background: var(--ink);
      color: white;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      flex-wrap: wrap;
      font-size: .86rem;
    }

    .footer-info {
      max-width: 650px;
      color: #c5ceca;
      font-size: .8rem;
    }

    .footer-legal {
      display: flex;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
      font-size: .85rem;
      color: #c5ceca;
    }

    .social-icons {
      display: flex;
      align-items: center;
      gap: 18px;
    }

    .social-icon {
      display: inline-flex;
      width: 26px;
      height: 26px;
      align-items: center;
      justify-content: center;
      color: #fff;
      opacity: .85;
    }

    .social-icon svg {
      display: block;
      width: 23px;
      height: 23px;
    }

    /* SCROLL REVEAL */

    .reveal {
      opacity: 0;
      transform: translateY(22px);
      transition:
        opacity .75s ease,
        transform .75s ease;
    }

    .reveal.visible {
      opacity: 1;
      transform: none;
    }

    /* RESPONSIVE */

    @media (max-width: 1000px) {
      .gallery-grid {
        gap: 12px;
      }

      nav {
        gap: 14px;
      }

      nav a {
        font-size: .83rem;
      }

      .booking-button {
        padding: 11px 14px;
      }
    }

    @media (max-width: 780px) {
      header {
        flex-wrap: wrap;
      }

      nav {
        margin-left: auto;
      }

      nav a {
        display: none;
      }

      .hero,
      .visit {
        grid-template-columns: 1fr;
      }

      .hero-photo {
        min-height: 360px;
        max-height: 470px;
      }

      .hero-copy {
        padding: 65px 24px;
      }

      .hero h1 {
        font-size: clamp(2.5rem, 9vw, 4.5rem);
      }

      .feature-grid {
        grid-template-columns: 1fr;
      }

      .feature-photo {
        aspect-ratio: 16 / 8;
      }

      .team-section {
        padding: 65px 22px;
      }

      .team-grid {
        grid-template-columns: 1fr 1fr;
        gap: 18px;
      }

      .team-card:last-child {
        grid-column: 1 / -1;
        max-width: 300px;
        width: 100%;
        margin: 0 auto;
      }

      .visit {
        gap: 25px;
      }

      footer {
        flex-direction: column;
        align-items: flex-start;
      }

      .hair-showcase {
        padding: 45px 14px 40px;
      }

      .gallery-heading {
        display: block;
      }

      .gallery-heading p {
        margin-top: 20px;
      }

      .gallery-grid {
        grid-template-columns: repeat(2, minmax(0,1fr));
      }

      .gallery-tile {
        aspect-ratio: 4 / 5;
      }

      .gallery-lightbox {
        gap: 8px;
        padding: 65px 12px 25px;
      }

      .lightbox-arrow {
        width: 36px;
        height: 36px;
        font-size: 18px;
      }
    }

    @media (max-width: 600px) {
      .price-item {
        grid-template-columns: 34px 1fr;
        gap: 10px 15px;
        padding: 23px 0;
      }

      .price-value {
        grid-column: 2;
        font-size: .86rem;
      }

      .price-item:hover {
        padding-left: 0;
        padding-right: 0;
      }

      .gallery-grid {
        gap: 9px;
      }

      .gallery-tile-overlay {
        padding: 24px 10px 10px;
      }

      .gallery-tile-label {
        font-size: .76rem;
      }

      .gallery-zoom {
        width: 25px;
        height: 25px;
        font-size: 14px;
      }

      .gallery-lightbox {
        padding: 65px 6px 30px;
      }

      .lightbox-arrow {
        width: 30px;
        height: 38px;
        border: 0;
        background: transparent;
      }

      #lightbox-image {
        max-height: calc(100dvh - 170px);
      }

      .lightbox-close {
        right: 12px;
      }

      .lightbox-bottom {
        font-size: .78rem;
      }
    }

    @media (max-width: 420px) {
      .team-grid {
        grid-template-columns: 1fr;
      }

      .team-card:last-child {
        grid-column: auto;
        max-width: none;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      html {
        scroll-behavior: auto;
      }

      .reveal {
        opacity: 1;
        transform: none;
        transition: none;
      }

      .gallery-tile img,
      .feature-photo img {
        transition: none;
      }
    }
  </style>
</head>

<body>

  <div class="notice">
    Unverbindliches Designkonzept ·
    Keine offizielle Website des Unternehmens ·
    Bilder sind Symbolbilder
  </div>

  <header>
    <a class="brand" href="#start">
      ${name.toUpperCase()}
    </a>

    <nav>
      <a href="#konzept">Über uns</a>
      <a href="#preise">Preise</a>
      <a href="#team">Das Team</a>
      <a href="#eindruecke">Galerie</a>
      <a href="#besuch">Standort</a>

      <button
        class="booking-button"
        type="button"
        disabled
        title="Demo: Buchungsfunktion noch nicht eingerichtet">
        Termin buchen
      </button>
    </nav>
  </header>

  <main>

    <!-- HERO -->

    <section class="hero" id="start">

      <div class="hero-copy">
        <div class="eyebrow">${category}</div>

        <h1>${headline}</h1>
        <p>${subheadline}</p>

        <div class="actions">
          <button
            class="booking-button hero-booking"
            type="button"
            disabled
            title="Demo: Buchungsfunktion noch nicht eingerichtet">
            Termin buchen
          </button>

          <a class="btn secondary" href="#besuch">
            Mehr entdecken
          </a>

          <a
            class="btn secondary"
            href="${mapsUrl}"
            target="_blank"
            rel="noopener noreferrer">
            Route planen
          </a>
        </div>
      </div>

      <div class="hero-photo">
        <img
          src="${heroImage}"
          alt="Symbolbild eines Friseursalons"
          fetchpriority="high">

        <div class="photo-label">
          Symbolbild · Designvorschlag
        </div>
      </div>

    </section>

    <!-- NEUER ÜBER-UNS-BEREICH -->

    ${aboutSection}

    <!-- PREISE -->

    ${pricesSection}

    <!-- TEAM -->

    ${teamSection}

    <!-- HAARTRANSFORMATION -->

    ${transformationSection}

    <!-- GALERIE -->

    ${gallerySection}

    <!-- STANDORT -->

    <section class="section visit" id="besuch">

      <div class="reveal">
        <div class="eyebrow">Besuch planen</div>

        <h2>Hier findest du uns.</h2>

        <p>${address}</p>

        <a
          class="btn"
          href="${mapsUrl}"
          target="_blank"
          rel="noopener noreferrer">
          In Google Maps öffnen ↗
        </a>

        <p class="rating">
          Google Maps: ${rating} / 5 ·
          ${reviewCount} Bewertungen
          (Stand: bereitgestellte Daten)
        </p>
      </div>

      <div class="reveal">
        <h3>Öffnungszeiten</h3>
        ${hoursHtml}
      </div>

    </section>

  </main>

  <footer>
    <strong>${name.toUpperCase()}</strong>

    <span class="footer-info">
      Unverbindlicher Website-Entwurf ·
      Nicht vom Unternehmen beauftragt ·
      Teamfotos und Haartransformation sind Designbeispiele
    </span>

    <div class="footer-legal">
      <span>Impressum</span>
      <span>Datenschutz</span>
    </div>

    ${socialIcons()}
  </footer>

  <script>

    // ======================================
    // SCROLL REVEAL
    // ======================================

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );

      document.querySelectorAll(".reveal").forEach(el => {
        observer.observe(el);
      });

    } else {
      document.querySelectorAll(".reveal").forEach(el => {
        el.classList.add("visible");
      });
    }

    // ======================================
    // HAARTRANSFORMATION
    // ======================================

    (function () {
      const section =
        document.getElementById("transformation");

      const canvas =
        document.getElementById("hair-showcase-canvas");

      const slider =
        document.getElementById("hair-slider");

      const label =
        document.getElementById("hair-frame-label");

      const replay =
        document.getElementById("hair-replay");

      const status =
        document.getElementById("hair-load-status");

      if (!section || !canvas || !slider || !label || !replay) {
        return;
      }

      const ctx = canvas.getContext("2d");

      if (!ctx) return;

      const SHEETS = [
        "/assets/animation_1.png",
        "/assets/animation_2.png",
        "/assets/animation_3.png"
      ];

      const COLUMNS = 3;
      const ROWS = 2;
      const FRAMES_PER_SHEET = COLUMNS * ROWS;
      const TOTAL_FRAMES = SHEETS.length * FRAMES_PER_SHEET;
      const LAST_FRAME = TOTAL_FRAMES - 1;
      const DURATION = 5000;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const images = [];
      const frames = [];

      let loaded = false;
      let visible = false;
      let autoplayUsed = false;
      let position = 0;
      let animationId = null;
      let playing = false;

      function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
      }

      function easeInOut(value) {
        return value * value * (3 - 2 * value);
      }

      function setError(message) {
        if (status) {
          status.hidden = false;
          status.textContent = message;
        }

        console.error(message);
      }

      function loadImage(src) {
        return new Promise((resolve, reject) => {
          const image = new Image();
          image.decoding = "async";

          image.onload = function () {
            resolve(image);
          };

          image.onerror = function () {
            reject(new Error(
              "Bild konnte nicht geladen werden: " + src
            ));
          };

          image.src = src;
        });
      }

      function prepareFrames() {
        frames.length = 0;

        for (const image of images) {
          const cellWidth = image.naturalWidth / COLUMNS;
          const cellHeight = image.naturalHeight / ROWS;

          if (
            image.naturalWidth % COLUMNS !== 0 ||
            image.naturalHeight % ROWS !== 0
          ) {
            throw new Error(
              "Spritesheet hat ungültige Bildmaße."
            );
          }

          for (let index = 0; index < FRAMES_PER_SHEET; index++) {
            const column = index % COLUMNS;
            const row = Math.floor(index / COLUMNS);

            frames.push({
              image: image,
              sx: column * cellWidth,
              sy: row * cellHeight,
              sw: cellWidth,
              sh: cellHeight
            });
          }
        }
      }

      function drawFrame() {
        if (!loaded) return;

        const firstIndex = Math.floor(position);

        const secondIndex = Math.min(
          firstIndex + 1,
          LAST_FRAME
        );

        const first = frames[firstIndex];
        const second = frames[secondIndex];

        if (!first || !second) return;

        const fraction = position - firstIndex;
        const blend = easeInOut(fraction);

        const width = canvas.width;
        const height = canvas.height;

        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, width, height);

        ctx.fillStyle = "#f5f3ee";
        ctx.fillRect(0, 0, width, height);

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        function paint(frame, alpha) {
          const scale = Math.max(
            width / frame.sw,
            height / frame.sh
          );

          const drawWidth = frame.sw * scale;
          const drawHeight = frame.sh * scale;

          const dx = (width - drawWidth) / 2;
          const dy = (height - drawHeight) / 2;

          ctx.globalAlpha = alpha;

          ctx.drawImage(
            frame.image,
            frame.sx,
            frame.sy,
            frame.sw,
            frame.sh,
            dx,
            dy,
            drawWidth,
            drawHeight
          );
        }

        paint(first, 1);

        if (secondIndex !== firstIndex && blend > 0) {
          paint(second, blend);
        }

        ctx.globalAlpha = 1;
      }

      function update(value) {
        const number = Number(value);

        position = clamp(
          Number.isFinite(number) ? number : 0,
          0,
          LAST_FRAME
        );

        slider.value = String(position);

        label.textContent =
          String(Math.round(position) + 1).padStart(2, "0") +
          " / " +
          TOTAL_FRAMES;

        drawFrame();
      }

      function resizeCanvas() {
        const bounds = canvas.getBoundingClientRect();

        const dpr = Math.min(
          window.devicePixelRatio || 1,
          2
        );

        const width = Math.max(
          1,
          Math.round(bounds.width * dpr)
        );

        const height = Math.max(
          1,
          Math.round(bounds.height * dpr)
        );

        if (
          canvas.width !== width ||
          canvas.height !== height
        ) {
          canvas.width = width;
          canvas.height = height;
        }

        drawFrame();
      }

      function stop() {
        playing = false;

        if (animationId !== null) {
          cancelAnimationFrame(animationId);
        }

        animationId = null;
      }

      function play() {
        if (!loaded) return;

        stop();
        update(0);

        if (reducedMotion) return;

        playing = true;

        let startTime = null;

        function tick(timestamp) {
          if (!playing) return;

          if (startTime === null) {
            startTime = timestamp;
          }

          const progress = clamp(
            (timestamp - startTime) / DURATION,
            0,
            1
          );

          update(easeInOut(progress) * LAST_FRAME);

          if (progress < 1) {
            animationId = requestAnimationFrame(tick);
          } else {
            update(LAST_FRAME);
            stop();
          }
        }

        animationId = requestAnimationFrame(tick);
      }

      function tryAutoplay() {
        if (!loaded || !visible || autoplayUsed) return;

        autoplayUsed = true;

        if (!reducedMotion) {
          play();
        }
      }

      slider.addEventListener("pointerdown", function () {
        autoplayUsed = true;
        stop();
      });

      slider.addEventListener(
        "touchstart",
        function () {
          autoplayUsed = true;
          stop();
        },
        { passive: true }
      );

      slider.addEventListener("keydown", function () {
        autoplayUsed = true;
        stop();
      });

      slider.addEventListener("input", function () {
        autoplayUsed = true;
        stop();
        update(slider.value);
      });

      replay.addEventListener("click", function () {
        autoplayUsed = true;
        play();
      });

      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          entries => {
            if (entries.some(entry => entry.isIntersecting)) {
              visible = true;
              tryAutoplay();
              observer.disconnect();
            }
          },
          { threshold: 0.25 }
        );

        observer.observe(section);

      } else {
        visible = true;
      }

      Promise.all(SHEETS.map(loadImage))
        .then(function (loadedImages) {
          images.push(...loadedImages);
          prepareFrames();

          if (frames.length !== TOTAL_FRAMES) {
            throw new Error(
              "Es wurden nicht alle 18 Frames gefunden."
            );
          }

          loaded = true;
          replay.disabled = false;

          resizeCanvas();
          update(0);
          tryAutoplay();
        })
        .catch(function (error) {
          setError(
            "Die Haartransformation konnte nicht geladen werden. " +
            "Bitte animation_1.png, animation_2.png " +
            "und animation_3.png im R2-Bucket prüfen."
          );

          console.error(error);
        });

      window.addEventListener("resize", resizeCanvas);

      update(0);
      resizeCanvas();

    })();

    // ======================================
    // INTERAKTIVE GALERIE
    // ======================================

    (function () {
      const gallery =
        document.getElementById("eindruecke");

      const lightbox =
        document.getElementById("gallery-lightbox");

      const image =
        document.getElementById("lightbox-image");

      const caption =
        document.getElementById("lightbox-caption");

      const counter =
        document.getElementById("lightbox-counter");

      const closeButton =
        document.getElementById("lightbox-close");

      const prevButton =
        document.getElementById("lightbox-prev");

      const nextButton =
        document.getElementById("lightbox-next");

      const jsonElement =
        document.getElementById("gallery-data");

      if (
        !gallery ||
        !lightbox ||
        !image ||
        !caption ||
        !counter ||
        !closeButton ||
        !prevButton ||
        !nextButton ||
        !jsonElement
      ) {
        return;
      }

      let items = [];

      try {
        items = JSON.parse(jsonElement.textContent);
      } catch (error) {
        console.error("Galeriedaten ungültig:", error);
        return;
      }

      if (!Array.isArray(items) || items.length === 0) {
        return;
      }

      const tiles = gallery.querySelectorAll(
        "[data-gallery-index]"
      );

      let current = 0;
      let previousFocus = null;
      let touchStartX = null;
      let touchStartY = null;

      function isOpen() {
        return !lightbox.hidden;
      }

      function show(index) {
        current = (
          (index % items.length) + items.length
        ) % items.length;

        const item = items[current];

        image.src = item.src;
        image.alt = item.label + " – Designbeispiel";

        caption.textContent = item.label;

        counter.textContent =
          String(current + 1).padStart(2, "0") +
          " / " +
          String(items.length).padStart(2, "0");
      }

      function open(index) {
        previousFocus = document.activeElement;

        show(index);

        lightbox.hidden = false;
        lightbox.setAttribute("aria-hidden", "false");

        document.body.classList.add("gallery-open");

        closeButton.focus();
      }

      function close() {
        lightbox.hidden = true;
        lightbox.setAttribute("aria-hidden", "true");

        document.body.classList.remove("gallery-open");

        image.removeAttribute("src");

        if (
          previousFocus &&
          typeof previousFocus.focus === "function"
        ) {
          previousFocus.focus();
        }
      }

      function next() {
        show(current + 1);
      }

      function previous() {
        show(current - 1);
      }

      tiles.forEach(tile => {
        tile.addEventListener("click", function () {
          const index = Number(
            tile.getAttribute("data-gallery-index")
          );

          if (Number.isInteger(index)) {
            open(index);
          }
        });
      });

      closeButton.addEventListener("click", close);
      prevButton.addEventListener("click", previous);
      nextButton.addEventListener("click", next);

      lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) {
          close();
        }
      });

      document.addEventListener("keydown", function (event) {
        if (!isOpen()) return;

        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }

        if (event.key === "ArrowRight") {
          event.preventDefault();
          next();
        }

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          previous();
        }

        if (event.key === "Tab") {
          const controls = [
            closeButton,
            prevButton,
            nextButton
          ];

          const index = controls.indexOf(
            document.activeElement
          );

          if (index !== -1) {
            event.preventDefault();

            const delta = event.shiftKey ? -1 : 1;

            const nextIndex = (
              index + delta + controls.length
            ) % controls.length;

            controls[nextIndex].focus();
          }
        }
      });

      lightbox.addEventListener(
        "touchstart",
        function (event) {
          if (!isOpen()) return;

          const touch = event.changedTouches[0];

          touchStartX = touch.clientX;
          touchStartY = touch.clientY;
        },
        { passive: true }
      );

      lightbox.addEventListener(
        "touchend",
        function (event) {
          if (
            !isOpen() ||
            touchStartX === null ||
            touchStartY === null
          ) {
            return;
          }

          const touch = event.changedTouches[0];

          const diffX = touch.clientX - touchStartX;
          const diffY = touch.clientY - touchStartY;

          touchStartX = null;
          touchStartY = null;

          if (
            Math.abs(diffX) > 45 &&
            Math.abs(diffX) > Math.abs(diffY)
          ) {
            if (diffX < 0) {
              next();
            } else {
              previous();
            }
          }
        },
        { passive: true }
      );

    })();

  </script>

</body>
</html>`;
}

// ============================================
// CLOUDFLARE WORKER
// ============================================

export default {
  async fetch(request, env) {
    try {
      return await handleRequest(request, env);
    } catch (error) {
      console.error("Uncaught Worker error:", error);

      return new Response(
        "Interner Fehler beim Laden der Website.",
        {
          status: 500,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store"
          }
        }
      );
    }
  }
};

// ============================================
// REQUEST HANDLER
// ============================================

async function handleRequest(request, env) {
  const url = new URL(request.url);

  const imageTypes = {
    "animation_1.png": "image/png",
    "animation_2.png": "image/png",
    "animation_3.png": "image/png",

    "animation.png": "image/png",
    "animation_new.png": "image/png",
    "hair-transformation.png": "image/png",

    "team-01.png": "image/png",
    "team-02.png": "image/png",
    "team-03.png": "image/png"
  };

  // ========================================
  // R2 BILDER
  // ========================================

  if (url.pathname.startsWith("/assets/")) {
    if (
      request.method !== "GET" &&
      request.method !== "HEAD"
    ) {
      return new Response(
        "Method not allowed",
        { status: 405 }
      );
    }

    const filename = url.pathname.slice(
      "/assets/".length
    );

    const contentType = imageTypes[filename];

    if (!contentType) {
      return new Response(
        "Bild nicht gefunden",
        { status: 404 }
      );
    }

    if (!env.ASSETS) {
      return new Response(
        "R2 Binding ASSETS fehlt",
        { status: 500 }
      );
    }

    let image;

    try {
      image = await env.ASSETS.get(filename);
    } catch (error) {
      console.error("R2 read failed:", error);

      return new Response(
        "Fehler beim Laden des Bildes.",
        { status: 500 }
      );
    }

    if (!image) {
      return new Response(
        "Bild nicht gefunden",
        { status: 404 }
      );
    }

    return new Response(
      request.method === "HEAD" ? null : image.body,
      {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=3600",
          "X-Content-Type-Options": "nosniff"
        }
      }
    );
  }

  // ========================================
  // N8N API
  // ========================================

  if (url.pathname === "/api/create") {
    if (request.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405 }
      );
    }

    if (!env.API_SECRET || !env.PITCHES) {
      return Response.json(
        { error: "Server configuration missing" },
        { status: 500 }
      );
    }

    const authorization =
      request.headers.get("Authorization");

    if (authorization !== "Bearer " + env.API_SECRET) {
      return Response.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    let data;

    try {
      data = await request.json();
    } catch {
      return Response.json(
        { error: "Invalid JSON" },
        { status: 400 }
      );
    }

    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      typeof data.name !== "string" ||
      !data.name.trim()
    ) {
      return Response.json(
        { error: "Valid company name required" },
        { status: 400 }
      );
    }

    const slug = createSlug(data.name);

    if (!slug) {
      return Response.json(
        { error: "Could not generate slug" },
        { status: 400 }
      );
    }

    try {
      await env.PITCHES.put(
        slug,
        JSON.stringify(data)
      );
    } catch (error) {
      console.error("KV write failed:", error);

      return Response.json(
        { error: "Could not save company" },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      slug,
      demoUrl: url.origin + "/" + slug
    });
  }

  // ========================================
  // WEBSITE AUS KV LADEN
  // ========================================

  if (
    request.method !== "GET" &&
    request.method !== "HEAD"
  ) {
    return new Response(
      "Method not allowed",
      { status: 405 }
    );
  }

  let slug;

  try {
    slug = decodeURIComponent(
      url.pathname.replace(/^\/+|\/+$/g, "")
    );
  } catch {
    return new Response(
      "Ungültige URL",
      { status: 400 }
    );
  }

  if (!slug) {
    return new Response(
      "Website-Pitch-Generator: Bitte Unternehmens-Slug angeben.",
      { status: 200 }
    );
  }

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return new Response(
      "Ungültiger Slug",
      { status: 400 }
    );
  }

  if (!env.PITCHES) {
    return new Response(
      "KV Binding PITCHES fehlt.",
      { status: 500 }
    );
  }

  let business;

  try {
    business = await env.PITCHES.get(slug, "json");
  } catch (error) {
    console.error("KV read failed:", error);

    return new Response(
      "Fehler beim Laden der Unternehmensdaten.",
      { status: 500 }
    );
  }

  if (!business) {
    return new Response(
      'Kein Unternehmen für "' + slug + '" gefunden.',
      { status: 404 }
    );
  }

  const html = renderPage(business);

  return new Response(
    request.method === "HEAD" ? null : html,
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      }
    }
  );
}
