function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncate(str, max) {
  if (!str) return "";
  return str.length > max ? str.slice(0, max - 1) + "…" : str;
}

function formatMs(ms) {
  const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function formatRelative(isoDate) {
  if (!isoDate) return "";
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000));
  if (diffMin < 60) return `il y a ${diffMin}m`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `il y a ${diffH}h`;
  return `il y a ${Math.floor(diffH / 24)}j`;
}

async function fetchCoverB64(images) {
  try {
    if (!images?.length) return "";
    // Use 300x300 medium-high resolution cover (index 1) or largest (index 0) for crisp rendering
    const imgObj = images[1] || images[0];
    if (!imgObj?.url) return "";
    const r = await fetch(imgObj.url);
    if (!r.ok) return "";
    const buf = Buffer.from(await r.arrayBuffer());
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return "";
  }
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  let isLive = false;
  let statusLabel = "DERNIÈRE ÉCOUTE";
  let title = "Spotify non configuré";
  let artists = "Ajoutez les variables sur Vercel";
  let mainCover = "";
  let progressPct = 0;
  let elapsedStr = "0:00";
  let remainStr = "0:00";
  let history = [];

  try {
    if (clientId && clientSecret && refreshToken) {
      const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
      const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
          Authorization: `Basic ${basic}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: refreshToken,
        }),
      });

      const tokenData = await tokenRes.json();
      const accessToken = tokenData.access_token;

      if (accessToken) {
        const [nowRes, recentRes] = await Promise.all([
          fetch("https://api.spotify.com/v1/me/player/currently-playing", {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch("https://api.spotify.com/v1/me/player/recently-played?limit=15", {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        let nowData = null;
        if (nowRes.status === 200) {
          nowData = await nowRes.json();
        }
        const recentData = recentRes.status === 200 ? await recentRes.json() : null;
        const recentItems = recentData?.items || [];

        let mainTrack = null;
        let historySource = recentItems;

        if (nowData && nowData.is_playing && nowData.item) {
          isLive = true;
          statusLabel = "À L'ÉCOUTE";
          mainTrack = nowData.item;
          const prog = nowData.progress_ms || 0;
          const dur = mainTrack.duration_ms || 1;
          progressPct = Math.min(100, Math.max(4, Math.round((prog / dur) * 100)));
          elapsedStr = formatMs(prog);
          remainStr = `-${formatMs(Math.max(0, dur - prog))}`;
        } else if (recentItems.length) {
          mainTrack = recentItems[0].track;
          statusLabel = `DERNIÈRE ÉCOUTE · ${formatRelative(recentItems[0].played_at).toUpperCase()}`;
          const dur = mainTrack.duration_ms || 0;
          progressPct = 100;
          elapsedStr = formatMs(dur);
          remainStr = "0:00";
          historySource = recentItems.slice(1);
        }

        if (mainTrack) {
          title = truncate(mainTrack.name, 26);
          artists = truncate((mainTrack.artists || []).map((a) => a.name).join(", "), 32);

          // Deduplicate history: exclude mainTrack and any repeated tracks
          const seen = new Set([mainTrack.id || mainTrack.name]);
          const histSlice = [];
          for (const it of historySource) {
            const tr = it?.track;
            if (!tr) continue;
            const key = tr.id || tr.name;
            if (seen.has(key)) continue;
            seen.add(key);
            histSlice.push(it);
            if (histSlice.length === 2) break;
          }

          const [mCover, ...hCovers] = await Promise.all([
            fetchCoverB64(mainTrack.album?.images),
            ...histSlice.map((it) => fetchCoverB64(it.track?.album?.images)),
          ]);
          mainCover = mCover;
          history = histSlice.map((it, idx) => ({
            name: truncate(it.track?.name || "", 24),
            artist: truncate((it.track?.artists || []).map((a) => a.name).join(", "), 26),
            ago: formatRelative(it.played_at),
            cover: hCovers[idx] || "",
          }));
        }
      }
    }
  } catch {
    statusLabel = "SPOTIFY";
    title = "Erreur de chargement";
    artists = "Réessayez dans un instant";
  }

  const accent = isLive ? "#FA243C" : "#A1A1AA";
  const barWidth = Math.round((302 * progressPct) / 100);

  const coverNode = mainCover
    ? `<image x="20" y="20" width="76" height="76" href="${mainCover}" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="20" y="20" width="76" height="76" fill="#2C2C2E"/>`;

  const eqHtml = isLive
    ? `<g transform="translate(396, 22)">
        <rect x="0" y="2" width="3" height="12" rx="1.5" fill="#FA243C" style="transform-origin:1.5px 14px" class="eq1"/>
        <rect x="6" y="0" width="3" height="14" rx="1.5" fill="#FA243C" style="transform-origin:7.5px 14px" class="eq2"/>
        <rect x="12" y="4" width="3" height="10" rx="1.5" fill="#FA243C" style="transform-origin:13.5px 14px" class="eq3"/>
      </g>`
    : "";

  const histRows = history
    .map((h, i) => {
      const y = 46 + i * 44;
      const img = h.cover
        ? `<image x="454" y="${y}" width="34" height="34" href="${h.cover}" preserveAspectRatio="xMidYMid slice"/>`
        : `<rect x="454" y="${y}" width="34" height="34" fill="#2C2C2E"/>`;
      const divider =
        i === 0
          ? `<line x1="454" y1="${y + 39}" x2="836" y2="${y + 39}" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1"/>`
          : "";
      return `<g>
        <clipPath id="hc${i}"><rect x="454" y="${y}" width="34" height="34" rx="7"/></clipPath>
        <g clip-path="url(#hc${i})">${img}</g>
        <text x="500" y="${y + 14}" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="12.5" font-weight="600" fill="#F4F4F5">${escapeXml(h.name)}</text>
        <text x="500" y="${y + 30}" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="11" fill="#8E8E93">${escapeXml(h.artist)}</text>
        <text x="836" y="${y + 21}" text-anchor="end" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="11" fill="#71717A">${escapeXml(h.ago)}</text>
        ${divider}
      </g>`;
    })
    .join("\n");

  const svg = `<svg width="860" height="140" viewBox="0 0 860 140" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cardClip"><rect x="1" y="1" width="858" height="138" rx="18"/></clipPath>
    <clipPath id="mainCoverClip"><rect x="20" y="20" width="76" height="76" rx="12"/></clipPath>
    <radialGradient id="appleGlow" cx="10%" cy="20%" r="50%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#1C1C1E" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
    .pulse { animation: pulseA 1.5s ease-in-out infinite; }
    .eq1 { animation: eq 0.85s ease-in-out infinite; }
    .eq2 { animation: eq 0.65s ease-in-out 0.2s infinite; }
    .eq3 { animation: eq 1.05s ease-in-out 0.4s infinite; }
    @keyframes pulseA { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
    @keyframes eq { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
  </style>

  <g clip-path="url(#cardClip)">
    <rect x="1" y="1" width="858" height="138" rx="18" fill="#1C1C1E"/>
    <rect x="1" y="1" width="858" height="138" rx="18" fill="url(#appleGlow)"/>

    <!-- Left: Apple Music Now Playing -->
    <g clip-path="url(#mainCoverClip)">${coverNode}</g>
    <rect x="20" y="20" width="76" height="76" rx="12" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1"/>

    <circle cx="115" cy="30" r="3" fill="${accent}" class="${isLive ? "pulse" : ""}"/>
    <text x="125" y="34" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="10.5" font-weight="700" fill="${accent}" letter-spacing="0.8">${escapeXml(statusLabel)}</text>
    ${eqHtml}

    <text x="112" y="60" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif" font-size="17" font-weight="700" fill="#FFFFFF">${escapeXml(title)}</text>
    <text x="112" y="82" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="13" fill="#A1A1AA">${escapeXml(artists)}</text>

    <!-- Scrubber -->
    <text x="20" y="121" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="10.5" fill="#71717A">${escapeXml(elapsedStr)}</text>
    <rect x="54" y="115" width="302" height="4" rx="2" fill="#FFFFFF" fill-opacity="0.14"/>
    <rect x="54" y="115" width="${barWidth}" height="4" rx="2" fill="#FFFFFF" fill-opacity="0.88"/>
    <circle cx="${54 + barWidth}" cy="117" r="4" fill="#FFFFFF"/>
    <text x="412" y="121" text-anchor="end" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="10.5" fill="#71717A">${escapeXml(remainStr)}</text>

    <!-- Divider -->
    <line x1="434" y1="20" x2="434" y2="120" stroke="#FFFFFF" stroke-opacity="0.10" stroke-width="1"/>

    <!-- Right: Timeline Écoutés récemment -->
    <text x="454" y="32" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="10.5" font-weight="700" fill="#71717A" letter-spacing="0.9">ÉCOUTÉS RÉCEMMENT</text>
    ${histRows || `<text x="454" y="76" font-family="-apple-system, sans-serif" font-size="12" fill="#71717A">Aucun historique récent</text>`}
  </g>

  <rect x="1" y="1" width="858" height="138" rx="18" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1"/>
</svg>`;

  res.status(200).send(svg);
}
