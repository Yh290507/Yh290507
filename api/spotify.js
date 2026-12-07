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

export default async function handler(req, res) {
  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  let statusLabel = "DERNIÈRE ÉCOUTE";
  let title = "Spotify non configuré";
  let artists = "Ajoutez les variables sur Vercel";
  let coverTag = "";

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
        let trackItem = null;

        const nowRes = await fetch(
          "https://api.spotify.com/v1/me/player/currently-playing",
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        if (nowRes.status === 200) {
          const nowData = await nowRes.json();
          if (nowData && nowData.is_playing && nowData.item) {
            statusLabel = "ÉCOUTE EN CE MOMENT";
            trackItem = nowData.item;
          }
        }

        if (!trackItem) {
          const recentRes = await fetch(
            "https://api.spotify.com/v1/me/player/recently-played?limit=1",
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );
          if (recentRes.status === 200) {
            const recentData = await recentRes.json();
            if (recentData?.items?.length) {
              trackItem = recentData.items[0].track;
            }
          }
        }

        if (trackItem) {
          title = truncate(trackItem.name, 26);
          artists = truncate(
            (trackItem.artists || []).map((a) => a.name).join(", "),
            30
          );

          const images = trackItem.album?.images || [];
          const imgObj = images.length > 1 ? images[images.length - 1] : images[0];
          if (imgObj?.url) {
            const imgRes = await fetch(imgObj.url);
            const buf = Buffer.from(await imgRes.arrayBuffer());
            const b64 = buf.toString("base64");
            coverTag = `<image x="14" y="14" width="68" height="68" href="data:image/jpeg;base64,${b64}" preserveAspectRatio="xMidYMid slice"/>`;
          }
        }
      }
    }
  } catch (err) {
    statusLabel = "SPOTIFY";
    title = "Erreur de chargement";
    artists = "Réessayez dans un instant";
  }

  const svg = `<svg width="380" height="96" viewBox="0 0 380 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="coverClip">
      <rect x="14" y="14" width="68" height="68" rx="8"/>
    </clipPath>
  </defs>
  <style>
    .eq1 { animation: eq 0.9s ease-in-out infinite; transform-origin: bottom; }
    .eq2 { animation: eq 0.7s ease-in-out 0.2s infinite; transform-origin: bottom; }
    .eq3 { animation: eq 1.1s ease-in-out 0.4s infinite; transform-origin: bottom; }
    .eq4 { animation: eq 0.8s ease-in-out 0.1s infinite; transform-origin: bottom; }
    @keyframes eq { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
  </style>
  <rect x="1" y="1" width="378" height="94" rx="12" fill="#0D0D0F" stroke="#3F3F46" stroke-width="1.2"/>
  <g clip-path="url(#coverClip)">
    <rect x="14" y="14" width="68" height="68" rx="8" fill="#18181B"/>
    ${coverTag}
  </g>
  <circle cx="100" cy="26" r="3" fill="#FAFAFA"/>
  <text x="110" y="30" font-family="'Consolas', 'Courier New', monospace" font-size="10.5" font-weight="600" fill="#A1A1AA" letter-spacing="0.8">${escapeXml(statusLabel)}</text>
  <text x="96" y="53" font-family="'Segoe UI', -apple-system, sans-serif" font-size="14.5" font-weight="700" fill="#FAFAFA">${escapeXml(title)}</text>
  <text x="96" y="73" font-family="'Segoe UI', -apple-system, sans-serif" font-size="12.5" fill="#A1A1AA">${escapeXml(artists)}</text>
  <g transform="translate(334, 48)">
    <rect x="0" y="0" width="3.5" height="18" rx="1.75" fill="#E4E4E7" style="transform-origin: 1.75px 18px;" class="eq1"/>
    <rect x="7" y="0" width="3.5" height="24" rx="1.75" fill="#FAFAFA" style="transform-origin: 8.75px 24px;" class="eq2"/>
    <rect x="14" y="0" width="3.5" height="14" rx="1.75" fill="#A1A1AA" style="transform-origin: 15.75px 14px;" class="eq3"/>
    <rect x="21" y="0" width="3.5" height="20" rx="1.75" fill="#E4E4E7" style="transform-origin: 22.75px 20px;" class="eq4"/>
  </g>
</svg>`;

  res.status(200).send(svg);
}
