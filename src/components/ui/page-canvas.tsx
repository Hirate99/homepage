/**
 * Paints the document canvas in the page's own colour. The body defaults to
 * white, which otherwise shows through during loads, skipped view transitions
 * and overscroll. An inline <style> leaves the DOM with the page that owns it.
 */
export function PageCanvas({ color, dark }: { color: string; dark: boolean }) {
  return (
    <style>{`html,body{background-color:${color}}html{color-scheme:${dark ? 'dark' : 'light'}}`}</style>
  );
}
