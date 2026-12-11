import LiveControl from './LiveControl'
import { useAuth } from './auth'

const repo = 'https://github.com/adnan-laigroo/ghost-gps-web-bridge'
const currentBridgeDownload = `${repo}/releases/latest/download/GhostGPSBridge-Windows-x64.zip`
const bridgeBuilds = `${repo}/actions/workflows/build-windows-bridge.yml`

function App() {
  const { user, logOut } = useAuth()
  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Ghost GPS home"><span className="brand-mark" aria-hidden="true">G</span><span className="brand-copy"><strong>Ghost<span>GPS</span></strong><small>TEST CONTROL</small></span></a>
      <nav className="main-nav" aria-label="Main navigation"><a href="#controls">Controls</a><a href="#setup">Windows bridge</a><a href={`${repo}/blob/main/bridge/README.md`} target="_blank" rel="noreferrer">Help ↗</a></nav>
      {user ? <details className="profile-menu"><summary><span className="profile-avatar">{user.email?.slice(0, 1).toUpperCase() || 'A'}</span><span className="profile-email">{user.email || 'Account'}</span><span aria-hidden="true">⌄</span></summary><div className="profile-popover"><b>Signed in</b><small>{user.email}</small><button type="button" onClick={() => void logOut()}>Sign out</button></div></details> : <a className="account-button" href="#live-control-title">Sign in <span aria-hidden="true">↓</span></a>}
    </header>

    <main id="top" className="page-content">
      <section className="intro-row">
        <div><div className="eyebrow"><span className="eyebrow-line" /> AUTHORIZED DEVICE TESTING</div><h1>Location test control</h1><p className="intro-copy">Connect the Windows bridge, choose a connected iPhone, and send a test location.</p></div>
        <a className="outline-link" href={`${repo}/issues`} target="_blank" rel="noreferrer">Report a problem ↗</a>
      </section>

      <div id="controls"><LiveControl /></div>

      <section id="setup" className="setup-card" aria-labelledby="setup-title">
        <div className="setup-heading"><div><div className="panel-kicker">GETTING STARTED</div><h2 id="setup-title">Connect your Windows PC</h2><p>The bridge runs on the same PC that is paired with your iPhone. Keep it open while sending commands.</p></div><a className="primary-button" href={currentBridgeDownload} target="_blank" rel="noreferrer">Download Windows bridge ZIP <span aria-hidden="true">↗</span></a></div>
        <ol className="setup-steps">
          <li><span>1</span><div><b>Prepare Firebase</b><p>Complete the one-time account and database setup in the guide.</p><a href={`${repo}/blob/main/cloud/README.md`} target="_blank" rel="noreferrer">Firebase setup ↗</a></div></li>
          <li><span>2</span><div><b>Download and start the bridge</b><p>Download the latest public release, extract the full ZIP, then run <code>GhostGPSBridge.exe</code>. The direct release download is public and does not require a GitHub login.</p><a href={currentBridgeDownload} target="_blank" rel="noreferrer">Download latest ZIP ↗</a><br /><a href={`${repo}/releases`} target="_blank" rel="noreferrer">Release notes and older versions ↗</a><br /><a href={bridgeBuilds} target="_blank" rel="noreferrer">Build log ↗</a></div></li>
          <li><span>3</span><div><b>Connect and discover iPhones</b><p>Trust and pair each test iPhone with the PC. Sign into the bridge using the same account as this dashboard.</p><a href={`${repo}/blob/main/bridge/README.md`} target="_blank" rel="noreferrer">Full bridge guide ↗</a></div></li>
        </ol>
      </section>

      <aside className="capability-note"><span aria-hidden="true">i</span><p><b>Know what this tool changes.</b> It uses Apple's developer location simulation for authorized testing. It is not a permanent, system-wide GPS override; other apps may ignore or detect simulated locations. A real iPhone and Windows PC are required to validate device behavior.</p></aside>

      <footer className="footer"><span>GHOST GPS · TEST CONTROL</span><span><a href={`${repo}/blob/main/docs/security.md`} target="_blank" rel="noreferrer">Security</a><a href={`${repo}/blob/main/README.md`} target="_blank" rel="noreferrer">Project README</a><a href={repo} target="_blank" rel="noreferrer">GitHub ↗</a></span></footer>
    </main>
  </div>
}

export default App
