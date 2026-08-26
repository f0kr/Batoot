import { ImageResponse } from 'next/og';

export const alt = 'Batoot — daily to-dos';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Satori (which renders this) needs TTF/OTF — Google's default response is
 * woff2, which it can't parse. Sending an old User-Agent gets the TTF variant.
 * Falls back to the built-in font if the fetch fails, so a build without
 * network access still produces a valid card.
 */
async function fredoka(): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      'https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap',
      { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 6.1)' } },
    ).then((r) => r.text());

    const url = css.match(/src:\s*url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

/** The duck head from the icon, at whatever size the card needs. */
function Duck({
  size: s,
  head = '#fffdf6',
  mark = '#4d3616',
}: {
  size: number;
  head?: string;
  mark?: string;
}) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24">
      <circle cx="14.8" cy="11.4" r="7.6" fill={head} />
      <path d="M8.4 8.9C2.6 8.9 0.8 10.2 0.8 11.6S2.6 14.3 8.4 14.3Z" fill={mark} />
      <circle cx="12.6" cy="9.6" r="1.7" fill={mark} />
      <path
        d="M4 20.4q3.6-2.2 7.2 0t7.2 0"
        fill="none"
        stroke={head}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

/** One of the taped photos from the app's wall, as decoration. */
function TapedCard({
  top,
  left,
  rotate,
  scale = 1,
}: {
  top: number;
  left: number;
  rotate: number;
  scale?: number;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `rotate(${rotate}deg) scale(${scale})`,
        background: '#ffffff',
        border: '3px solid #f4e2b8',
        borderRadius: 12,
        padding: 10,
        paddingBottom: 22,
        boxShadow: '0 14px 34px rgba(150,110,30,0.18)',
      }}
    >
      <div
        style={{
          width: 150,
          height: 114,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#fdf3dc',
          borderRadius: 6,
        }}
      >
        <Duck size={76} head="#f7bd24" mark="#b98505" />
      </div>
      <div
        style={{
          position: 'absolute',
          top: -14,
          width: 74,
          height: 26,
          background: 'rgba(248,217,121,0.85)',
          borderRadius: 3,
          transform: 'rotate(-7deg)',
        }}
      />
    </div>
  );
}

export default async function OpengraphImage() {
  const font = await fredoka();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #fffcf2 0%, #fff5da 55%, #ffefc0 100%)',
          position: 'relative',
        }}
      >
        <TapedCard top={62} left={78} rotate={-6} scale={0.9} />
        <TapedCard top={368} left={132} rotate={4} scale={0.72} />
        <TapedCard top={78} left={946} rotate={5} scale={0.74} />
        <TapedCard top={352} left={900} rotate={-4} scale={0.88} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
          <div
            style={{
              width: 132,
              height: 132,
              borderRadius: 44,
              background: '#f7bd24',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 18px 44px rgba(232,167,11,0.42)',
            }}
          >
            <Duck size={86} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                fontSize: 128,
                fontWeight: 700,
                color: '#7b5510',
                lineHeight: 1,
                letterSpacing: '-0.01em',
                ...(font ? { fontFamily: 'Fredoka' } : {}),
              }}
            >
              Batoot
            </div>
            <div style={{ fontSize: 40, fontWeight: 600, color: '#b09262', marginTop: 10 }}>
              daily to-dos
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            marginTop: 54,
            fontSize: 30,
            fontWeight: 600,
            color: '#9a7c4a',
            background: '#ffffff',
            border: '2px solid #f4e2b8',
            borderRadius: 999,
            padding: '16px 38px',
            alignItems: 'center',
          }}
        >
          keep paddling, you got this
          <svg width="34" height="34" viewBox="0 0 24 24" style={{ marginLeft: 12 }}>
            <circle cx="14.5" cy="11" r="8" fill="#f7bd24" />
            <path d="M7.5 8.2C3 8.2 1.3 9.5 1.3 11S3 13.8 7.5 13.8Z" fill="#f5921f" />
            <circle cx="12.7" cy="9.4" r="1.8" fill="#4d3616" />
          </svg>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: font ? [{ name: 'Fredoka', data: font, weight: 700, style: 'normal' }] : undefined,
    },
  );
}
