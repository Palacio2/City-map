/** The same markup as in index.html, so the page does not blink while the application starts. */
export default function PageLoader() {
  return (
    <div role="status" className="app-shell">
      <div className="app-shell-bar">KVARTAL<span>.</span></div>
    </div>
  );
}
