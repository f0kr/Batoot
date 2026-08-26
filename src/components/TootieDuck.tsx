export default function TootieDuck() {
  return (
    <svg width="72" height="58" viewBox="0 0 72 58" role="img" aria-label="Tootie the duck">
      {/* tail */}
      <path d="M58 28 L71 22 L67 33 Z" fill="#ffd977" stroke="#e9b526" strokeWidth="2" strokeLinejoin="round" />
      {/* body */}
      <ellipse cx="41" cy="33" rx="21" ry="13" fill="#ffd977" stroke="#e9b526" strokeWidth="2" />
      {/* head */}
      <circle cx="22" cy="18" r="12" fill="#ffd977" stroke="#e9b526" strokeWidth="2" />
      {/* bill */}
      <path
        d="M12 14.5C5 14.5 1.5 16.5 1.5 18.6C1.5 20.7 5 22.7 12 22.7Z"
        fill="#f5921f"
        stroke="#dc7c11"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* wing */}
      <path
        d="M33 30c6-5.5 16-5 20.5 1.5c-4.5 6-16 6.5-20.5-1.5z"
        fill="#ffe9b0"
        stroke="#e9b526"
        strokeWidth="1.6"
      />
      {/* face */}
      <circle cx="19" cy="16.5" r="2.4" fill="#4d3616" />
      <circle cx="19.9" cy="15.6" r="0.85" fill="#ffffff" />
      <circle cx="14" cy="22" r="2.7" fill="#f9b9a0" opacity="0.85" />
      {/* pond */}
      <path
        d="M6 52q6-3.6 12 0t12 0t12 0t12 0"
        fill="none"
        stroke="#a8d2c7"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The little duck head that stands in for a logo. */
export function DuckMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <circle cx="14.8" cy="11.4" r="7.6" fill="#fffdf6" />
      <path d="M8.4 8.9C2.6 8.9 0.8 10.2 0.8 11.6S2.6 14.3 8.4 14.3Z" fill="#4d3616" />
      <circle cx="12.6" cy="9.6" r="1.7" fill="#4d3616" />
      <path d="M4 20.4q3.6-2.2 7.2 0t7.2 0" fill="none" stroke="#fffdf6" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}
