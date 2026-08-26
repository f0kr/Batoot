import { ImageResponse } from 'next/og';

// iOS home-screen icon — relevant since this app is used mainly on iPad.
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f7bd24',
        }}
      >
        <svg width="120" height="120" viewBox="0 0 24 24">
          <circle cx="14.8" cy="11.4" r="7.6" fill="#fffdf6" />
          <path d="M8.4 8.9C2.6 8.9 0.8 10.2 0.8 11.6S2.6 14.3 8.4 14.3Z" fill="#4d3616" />
          <circle cx="12.6" cy="9.6" r="1.7" fill="#4d3616" />
          <path
            d="M4 20.4q3.6-2.2 7.2 0t7.2 0"
            fill="none"
            stroke="#fffdf6"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.75"
          />
        </svg>
      </div>
    ),
    size,
  );
}
