import LiveControl from './LiveControl'

const basePath = import.meta.env.BASE_URL
const currentBridgeDownload = `${basePath}downloads/GhostGPSBridge-Windows-x64.zip`
const downloadsUrl = `${basePath}downloads/`
const guideUrl = `${basePath}guide/`
const helpUrl = `${basePath}help/`
const securityUrl = `${basePath}security/`
const aboutUrl = `${basePath}about/`

function App() {
  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Ghost GPS home"><span className="brand-mark" aria-hidden="true">G</span><span className="brand-copy"><strong>Ghost<span>GPS</span></strong><small>TEST CONTROL</small></span></a>
      <nav className="main-nav" aria-label="Main navigation"><a href="#controls">Controls</a><a href="#setup">Windows bridge</a><a href={guideUrl}>Guides</a><a href={helpUrl}>Help</a><a href={aboutUrl}>About us</a></nav>
      <a className="account-button" href="#device-fleet-title">Connect this PC <span aria-hidden="true">↓</span></a>
    </header>

    <main id="top" className="page-content">
      <section className="intro-row">
        <div><div className="eyebrow"><span className="eyebrow-line" /> AUTHORIZED DEVICE TESTING</div><h1>Location test control</h1><p className="intro-copy">Connect the Windows bridge, choose a connected iPhone, and send a test location.</p></div>
        <a className="outline-link" href={`${helpUrl}#report`}>Report a problem</a>
      </section>

      <div id="controls"><LiveControl /></div>

      <section id="setup" className="setup-card" aria-labelledby="setup-title">
        <div className="setup-heading"><div><div className="panel-kicker">GETTING STARTED</div><h2 id="setup-title">Connect this Windows PC</h2><p>The dashboard talks directly to the bridge running on the same PC as your iPhone. There is no account or cloud command relay.</p></div><a className="primary-button" href={currentBridgeDownload}>Download Windows bridge ZIP <span aria-hidden="true">↓</span></a></div>
        <ol className="setup-steps">
          <li><span>1</span><div><b>Download and start the bridge</b><p>For authorized testing only. On the PC paired with your iPhone, extract the ZIP and run <code>GhostGPSBridge.exe</code>. Keep its window open.</p><a href={downloadsUrl}>Download and version details</a></div></li>
          <li><span>2</span><div><b>Pair the dashboard with this PC</b><p>Copy the one-time code shown in the bridge window and enter it in the dashboard. Each browser pairs only to its own PC.</p><a href={guideUrl}>Read the full setup guide</a></div></li>
          <li><span>3</span><div><b>Connect and discover iPhones</b><p>Trust and pair each test iPhone with the PC, then choose <b>Discover iPhones</b> in the dashboard.</p></div></li>
        </ol>
      </section>

      <aside className="capability-note"><span aria-hidden="true">i</span><p><b>Know what this tool changes.</b> It uses Apple's developer location simulation for authorized testing. It is not a permanent, system-wide GPS override; other apps may ignore or detect simulated locations. A real iPhone and Windows PC are required to validate device behavior.</p></aside>

      <footer className="footer"><span>GHOST GPS · TEST CONTROL</span><span><a href={guideUrl}>Guides</a><a href={downloadsUrl}>Downloads</a><a href={helpUrl}>Help</a><a href={securityUrl}>Security</a><a href={aboutUrl}>About us</a></span></footer>
    </main>
  </div>
}

export default App
