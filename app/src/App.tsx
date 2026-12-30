import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import toptalBadge from './toptal-badge.html?raw';

// index.html describes the home page. Other pages set their own title, description and address.
const setPageMeta = (title: string, description: string, path: string) => {
  const url = `https://www.pilatewave.in${path}`;
  document.title = title;
  document.querySelector('link[rel=canonical]')?.setAttribute('href', url);
  for (const [name, value] of [['og:url', url], ['og:title', title], ['og:description', description], ['description', description]])
    document.querySelector(`meta[property="${name}"], meta[name="${name}"]`)?.setAttribute('content', value);
};

const TextPage = ({ title, description, subtitle, path, children }: { title: string; description: string; subtitle: string; path: string; children: ReactNode }) => {
  useEffect(() => setPageMeta(`${title} | Pilatewave AI`, description, path), [title, description, path]);
  useEffect(() => { window.scrollTo(0, 0); }, []); // braces: newer browsers return a promise, which React would call as cleanup
  return (
    <main className="text-page">
      <h1>{title}</h1>
      <p>{subtitle}</p>
      {children}
      <p><Link to="/">Back to home</Link></p>
    </main>
  );
};

const PrivacyPolicy = () => (
  <TextPage title="Privacy Policy" path="/privacy-policy" description="How Pilatewave AI collects, uses and protects your data." subtitle="Effective Date: January 15, 2026">
    <h2>1. Data Collection</h2>
    <p>Pilatewave AI OPC Pvt Ltd collects minimal data necessary to provide AI consulting services. This may include contact information provided through our inquiry forms.</p>
    <h2>2. Use of Information</h2>
    <p>Data is used exclusively for communication and project management. We do not sell or share data with third parties.</p>
    <h2>3. Private AI Commitment</h2>
    <p>Our "Private AI" philosophy ensures that your proprietary business data is never used to train public models. We prioritize data sovereignty and encryption.</p>
    <h2>4. Compliance</h2>
    <p>We comply with applicable data protection laws in India and follow best practices for global standards like GDPR where applicable.</p>
  </TextPage>
);

const TermsOfService = () => (
  <TextPage title="Terms of Service" path="/terms-of-service" description="The terms for using the Pilatewave AI website and services." subtitle="Last Updated: January 15, 2026">
    <h2>1. Acceptance of Terms</h2>
    <p>By accessing our website or services, you agree to be bound by these terms.</p>
    <h2>2. Services</h2>
    <p>Pilatewave AI provides specialized AI consulting, workflow optimization, and custom ML solution development.</p>
    <h2>3. Limitation of Liability</h2>
    <p>Pilatewave AI shall not be liable for any indirect or consequential damages arising from the use of our consulting advice or AI implementations.</p>
    <h2>4. Governing Law</h2>
    <p>These terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in Bangalore, Karnataka.</p>
  </TextPage>
);

const Team = () => (
  <TextPage title="Team" path="/team" description="The people behind Pilatewave AI." subtitle="The people behind Pilatewave AI.">
    <h2><Link to="/team/abhijith-v-k">Abhijith V K</Link></h2>
    <p>Founder and lead architect</p>
  </TextPage>
);

const AbhijithVK = () => (
  <TextPage title="Abhijith V K" path="/team/abhijith-v-k" description="Abhijith V K is the founder and lead architect of Pilatewave AI." subtitle="Founder and lead architect, Pilatewave AI">
    <div className="person">
      <div>
        <p>Abhijith founded Pilatewave AI and leads its architecture, as a full-stack and AI engineer working mainly in Python and Go, with React and Vue on the front end.</p>
        <p>Earlier work includes an incident-resolution agent for Syngenta, a federated machine learning library at Devron, and work on the bot-builder platform at Gnani.ai.</p>
        <p>Member of the Toptal network since November 2022.</p>
      </div>
      {/* Toptal's own code, unchanged. Its styles apply only while this page is open. */}
      <div dangerouslySetInnerHTML={{ __html: toptalBadge }} />
    </div>
  </TextPage>
);

// One request, made four ways.
const demos: Record<string, ReactNode> = {
  Speak: <>“Move my delivery to Friday evening.”<br />“Done. It will arrive on Friday between 6 and 8.”<small>No screen and no hands needed.</small></>,
  Touch: <>When should we deliver?<div className="choices"><span>Thursday</span><span className="chosen">Friday evening</span><span>Saturday</span></div><small>The same request, shown as choices when a screen helps.</small></>,
  Headless: <><code>{'reschedule_delivery({ day: "Friday", slot: "evening" })'}</code><small>The same action, called by software with no interface.</small></>,
  'Connected app': <>A customer asks the assistant they already use. It reaches your service, checks permission and moves the delivery.<small>The same action, from outside your own app.</small></>,
};

const Home = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState('Speak');

  useEffect(() => {
    setPageMeta(
      'Pilatewave AI | Istories, Glamup and agentic UI',
      'Pilatewave AI builds Istories, an AI-first movie creation tool, and Glamup, semantic search for lifestyle shopping, and brings agentic interfaces to enterprises.',
      '/',
    );
    // The browser looks for the #section before React has drawn it.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    let stop = () => {};
    let left = false;
    // three.js loads after the text is on screen.
    import('./wave').then(({ startWave }) => {
      if (!left && canvas.current) stop = startWave(canvas.current);
    }).catch((error) => console.error('The wave could not start', error));
    return () => {
      left = true;
      stop();
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="wave" aria-hidden="true" />
      <main>
        <section className="scene hero" id="top"><div className="pin">
          <h1><span>We build AI</span> <span>for film, fashion</span> <span>and enterprise</span></h1>
          <p>Pilatewave AI makes Istories, for creating movies, and Glamup, for finding lifestyle products by meaning. We also bring agentic interfaces to enterprises, so their customers can use a service by voice, by touch or through connected apps.</p>
        </div></section>

        <section className="scene" id="istories"><div className="pin"><div className="copy">
          <p className="name">Istories</p>
          <h2>The first <span className="keep">AI-first</span> movie creation tool</h2>
          <p>Most tools add AI to a traditional editor. Istories starts from the story and puts AI at the centre of making the film.</p>
          <ul>
            <li><b>Begin with an idea.</b> Describe the story you want to tell, in your own words.</li>
            <li><b>Shape it scene by scene.</b> Direct characters, places and shots by asking for what you want.</li>
            <li><b>Stay the director.</b> Every choice remains yours to change until the cut is right.</li>
          </ul>
        </div></div></section>

        <section className="scene right" id="glamup"><div className="pin"><div className="copy">
          <p className="name">Glamup</p>
          <h2>Search for the look, not the keyword</h2>
          <p>Glamup is semantic search across lifestyle e-commerce. Shoppers describe what they have in mind, and Glamup looks for what they mean.</p>
          <ul>
            <li><b>One search, many stores.</b> “Something light for a beach wedding in December” is a complete query.</li>
            <li><b>Native listings for retail.</b> Shops list directly on Glamup, beside the wider catalogue.</li>
            <li><b>Customers come to you.</b> Listings lead shoppers straight to the retailer.</li>
          </ul>
        </div></div></section>

        <section className="scene" id="agentic"><div className="pin"><div className="copy">
          <p className="name">Agentic UI for enterprises</p>
          <h2>Let customers talk to your product</h2>
          <p>We help client-facing enterprises move to an agentic interface, where people use the whole service through AI: by voice, hands-free, or with the screen when they want it.</p>
          <div className="modes" role="group" aria-label="Ways to make the same request">
            {Object.keys(demos).map((name) => (
              <button key={name} type="button" aria-pressed={name === mode} onClick={() => setMode(name)}>{name}</button>
            ))}
          </div>
          <div className="demo" aria-live="polite">{demos[mode]}</div>
        </div></div></section>

        <section className="scene right" id="connected"><div className="pin"><div className="copy">
          <p className="name">Connected apps</p>
          <h2>Build it once, reach it from anywhere</h2>
          <p>The abilities behind your agentic interface are also open to connected apps, so customers can use your service from the assistants and devices they already have.</p>
          <ul>
            <li><b>Headless.</b> The same actions, callable with no interface at all.</li>
            <li><b>With a face when it helps.</b> Cards, choices and motion appear when seeing beats hearing.</li>
            <li><b>One set of rules.</b> Permissions and confirmations are defined once and apply on every route.</li>
          </ul>
        </div></div></section>

        <section className="scene" id="contact"><div className="pin"><div className="copy">
          <h2>Tell us what you want to build</h2>
          <p>Making a film, listing a shop, or giving your customers a voice: start with a note to us.</p>
          <p><a href="mailto:hello@pilatewave.in">hello@pilatewave.in</a></p>
        </div></div></section>
      </main>
      <footer>
        <div>
          <p>PILATEWAVEAI SOFTWARES (OPC) PRIVATE LIMITED</p>
          <p>CIN: U62099KA2024OPC184239</p>
          <p>26/C, Electronics City, Hosur Road Phase 1, Bangalore - 560100, KA, India</p>
        </div>
        <div>
          <Link to="/team">Team</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-of-service">Terms of Service</Link>
          <span>© 2026 PilatewaveAI</span>
        </div>
      </footer>
    </>
  );
};

const App = () => (
  <Router>
    <header>
      <a className="logo" href="/#top">
        <svg viewBox="0 0 34 40" aria-hidden="true"><path d="M4 9v7a13 13 0 0 0 26 0V9M17 14v23" /><circle cx="17" cy="6" r="4" /></svg>
        Pilatewave
      </a>
      <nav aria-label="Site">
        <a href="/#istories">Istories</a>
        <a href="/#glamup">Glamup</a>
        <a href="/#agentic">Agentic UI</a>
        <Link to="/team">Team</Link>
        <a href="/#contact">Contact</a>
      </nav>
    </header>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/team" element={<Team />} />
      <Route path="/team/abhijith-v-k" element={<AbhijithVK />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/terms-of-service" element={<TermsOfService />} />
    </Routes>
  </Router>
);

export default App;
