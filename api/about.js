export default function handler(req, res) {
  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  const nowTime = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Abidjan",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());

  const svg = `<svg width="860" height="420" viewBox="0 0 860 420" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="elevatedCard" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#121216"/>
      <stop offset="100%" stop-color="#09090B"/>
    </linearGradient>
    <linearGradient id="specTop" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="25%" stop-color="#FFFFFF" stop-opacity="0.14"/>
      <stop offset="75%" stop-color="#FFFFFF" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="clipLeft"><rect x="4" y="4" width="506" height="412" rx="14"/></clipPath>
  </defs>

  <style>
    .ring-spin {
      transform-origin: 445px 100px;
      animation: ringSpin 24s linear infinite;
    }
    @keyframes ringSpin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  </style>

  <!-- ================= PROFIL & PARCOURS ================= -->
  <g>
    <g clip-path="url(#clipLeft)">
      <rect x="4" y="4" width="506" height="412" rx="14" fill="url(#elevatedCard)"/>

      <!-- Subtle Rotating Architectural Geometry in background -->
      <g class="ring-spin" opacity="0.18">
        <circle cx="445" cy="100" r="88" stroke="#A1A1AA" stroke-width="1" stroke-dasharray="8 8" fill="none"/>
        <circle cx="445" cy="100" r="64" stroke="#71717A" stroke-width="1" stroke-dasharray="4 6" fill="none"/>
        <polygon points="445,26 509,63 509,137 445,174 381,137 381,63" stroke="#52525B" stroke-width="1" fill="none"/>
      </g>

      <line x1="20" y1="4.8" x2="494" y2="4.8" stroke="url(#specTop)" stroke-width="1"/>

      <text x="30" y="36" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" font-weight="700" fill="#A1A1AA" letter-spacing="1.2">
        PROFIL &amp; PARCOURS
      </text>

      <text x="30" y="76" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="21" font-weight="700" fill="#FAFAFA" letter-spacing="-0.2">
        Étudiant en L2 IT (Génie Logiciel)
      </text>
      <text x="30" y="104" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="21" font-weight="600" fill="#A1A1AA" letter-spacing="-0.2">
        à IIT Grand-Bassam.
      </text>

      <text x="30" y="144" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" fill="#D4D4D8">
        Passionné par le design et le code, j'aime concevoir des
      </text>
      <text x="30" y="168" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" fill="#D4D4D8">
        interfaces web fonctionnelles, sobres et très esthétiques.
      </text>
      <text x="30" y="192" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" fill="#A1A1AA">
        Je soigne chaque détail, de l'architecture au rendu final.
      </text>

      <line x1="30" y1="220" x2="482" y2="220" stroke="#27272A" stroke-width="1"/>

      <!-- VISION FUTURE -->
      <rect x="30" y="242" width="452" height="150" rx="12" fill="#141418" stroke="#27272A" stroke-width="1"/>
      <rect x="30" y="242" width="3.5" height="150" rx="1.75" fill="#FAFAFA"/>

      <text x="50" y="272" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" font-weight="700" fill="#FAFAFA" letter-spacing="1.2">
        VISION FUTURE
      </text>

      <text x="50" y="304" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" font-weight="600" fill="#FAFAFA">
        • Maîtriser plus de la moitié des langages de prog.
      </text>
      <text x="50" y="334" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" font-weight="500" fill="#D4D4D8">
        • Devenir développeur full-stack en freelance
      </text>
      <text x="50" y="364" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" font-weight="500" fill="#D4D4D8">
        • Fonder mon entreprise de data engineering
      </text>
    </g>
    <rect x="4" y="4" width="506" height="412" rx="14" stroke="#27272A" stroke-width="1.2"/>
  </g>

  <!-- ================= LOCALISATION & HEURE LIVE ================= -->
  <g>
    <rect x="522" y="4" width="334" height="176" rx="14" fill="url(#elevatedCard)" stroke="#27272A" stroke-width="1.2"/>
    <line x1="538" y1="4.8" x2="840" y2="4.8" stroke="url(#specTop)" stroke-width="1"/>

    <text x="546" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" font-weight="700" fill="#A1A1AA" letter-spacing="1.2">
      LOCALISATION
    </text>

    <text x="546" y="82" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="22" font-weight="700" fill="#FAFAFA">
      GRAND-BASSAM, CI
    </text>
    <text x="546" y="114" font-family="'Consolas', 'Courier New', monospace" font-size="15.5" font-weight="600" fill="#A1A1AA">
      ${nowTime} GMT · Côte d'Ivoire
    </text>

    <rect x="546" y="134" width="276" height="28" rx="8" fill="#141418" stroke="#27272A" stroke-width="1"/>
    <text x="684" y="152" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" font-weight="600" fill="#E4E4E7">
      Stage · Alternance · Freelance
    </text>
  </g>

  <!-- ================= EN CE MOMENT ================= -->
  <g>
    <rect x="522" y="192" width="334" height="224" rx="14" fill="url(#elevatedCard)" stroke="#27272A" stroke-width="1.2"/>
    <line x1="538" y1="192.8" x2="840" y2="192.8" stroke="url(#specTop)" stroke-width="1"/>

    <text x="546" y="224" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" font-weight="700" fill="#A1A1AA" letter-spacing="1.2">
      EN CE MOMENT
    </text>

    <text x="546" y="260" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13" font-weight="600" fill="#FAFAFA">
      • Focus : Django &amp; solutions innovantes
    </text>
    <text x="556" y="280" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="12" fill="#A1A1AA">
      Résoudre des problèmes concrets par le code
    </text>
    <line x1="546" y1="296" x2="832" y2="296" stroke="#27272A" stroke-width="1"/>

    <text x="546" y="324" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13" font-weight="600" fill="#FAFAFA">
      • Projets : Design UI/UX &amp; interfaces web
    </text>
    <line x1="546" y1="340" x2="832" y2="340" stroke="#27272A" stroke-width="1"/>

    <text x="546" y="368" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13" font-weight="600" fill="#FAFAFA">
      • Objectif : Stage ou Alternance
    </text>
    <line x1="546" y1="384" x2="832" y2="384" stroke="#27272A" stroke-width="1"/>

    <text x="546" y="404" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="12" fill="#D4D4D8">
      Ouvert aux collaborations &amp; freelance
    </text>
  </g>
</svg>`;

  res.status(200).send(svg);
}
