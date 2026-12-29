export default function Header({ mode }) {
  return (
    <header className="masthead">
      <div className="masthead-top">
        <span className="wordmark">Fit<span>Flow</span></span>
        <span className="masthead-meta">
          {mode === "api" ? "Connected to FitFlow API" : mode === "local" ? "Local demo mode — saved on this device" : "Loading…"}
        </span>
      </div>
      <h1 className="headline">Habits that<br /><em>move</em> with you.</h1>
      <p className="lede">
        A fitness habit tracker for the sessions you actually do — check in daily,
        watch the streak build, and keep the week honest.
      </p>
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <span key={copy}>
              Check in <b>·</b> Build the streak <b>·</b> Own the week <b>·</b> Recover <b>·</b> Repeat <b>·</b>&nbsp;
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
