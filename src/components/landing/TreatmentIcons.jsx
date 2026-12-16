/* Minimalist line-art icons for each treatment */

export function FaceIcon({ size = 18, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="M12 3C8 3 5.5 6 5.5 10v2c0 3.5 2.5 6.5 6.5 6.5s6.5-3 6.5-6.5v-2C18.5 6 16 3 12 3z" />
      <path d="M9.5 10h.01M14.5 10h.01" strokeWidth="1.6" />
      <path d="M10 14.5c.8.5 3.2.5 4 0" />
    </svg>
  );
}

export function LipsIcon({ size = 18, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="M3 9c2.5-2.2 5-2.2 9 0c4-2.2 6.5-2.2 9 0c-2.5 3-5 3-9 1.5C7 12 5.5 12 3 9z" />
      <path d="M3 9c3 1 6 1 9 0c3 1 6 1 9 0" />
    </svg>
  );
}

export function NoseIcon({ size = 18, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="M15 3L11 13.5c-.3 1-1 1.5-2 1.5H7.8c-.5 0-.5-.5.1-1L11 13.5" />
      <path d="M10.5 14.5c.3.8 1.2 1.3 2 1" />
    </svg>
  );
}

export function FaceProfileIcon({ size = 18, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="M7 3C5.5 5 5 8 5.5 11l1.5.5 2.5.5L8 13.5 7 14.5c.5 2.5 2 4.5 4.5 4.5H16" />
    </svg>
  );
}