/** Five beds of stone, filling from the bottom up. It waits 300 ms, so a quick page never shows it. */
export const Skeleton = ({ what }: { what: string }) => (
  <main id="main" className="wrap section">
    <div className="skel" role="status" aria-label={`Loading ${what}`}>
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  </main>
);
