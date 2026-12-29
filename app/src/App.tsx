import { useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { Clapperboard, Mail, Search } from 'lucide-react';

const PrivacyPolicy = () => (
  <div className="smooth-scroll-wrapper" style={{ padding: '8rem 2rem' }}>
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1>Privacy Policy</h1>
      <p style={{ marginTop: '2rem', color: '#888' }}>Effective Date: January 15, 2026</p>
      <section style={{ padding: '2rem 0', minHeight: 'auto', display: 'block', textAlign: 'left' }}>
        <h2>1. Data Collection</h2>
        <p>Pilatewave AI OPC Pvt Ltd collects minimal data necessary to provide AI consulting services. This may include contact information provided through our inquiry forms.</p>
        <h2 style={{ marginTop: '2rem' }}>2. Use of Information</h2>
        <p>Data is used exclusively for communication and project management. We do not sell or share data with third parties.</p>
        <h2 style={{ marginTop: '2rem' }}>3. Private AI Commitment</h2>
        <p>Our "Private AI" philosophy ensures that your proprietary business data is never used to train public models. We prioritize data sovereignty and encryption.</p>
        <h2 style={{ marginTop: '2rem' }}>4. Compliance</h2>
        <p>We comply with applicable data protection laws in India and follow best practices for global standards like GDPR where applicable.</p>
      </section>
      <Link to="/" className="btn-primary" style={{ marginTop: '2rem' }}>Back to Home</Link>
    </div>
  </div>
);

const TermsOfService = () => (
  <div className="smooth-scroll-wrapper" style={{ padding: '8rem 2rem' }}>
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1>Terms of Service</h1>
      <p style={{ marginTop: '2rem', color: '#888' }}>Last Updated: January 15, 2026</p>
      <section style={{ padding: '2rem 0', minHeight: 'auto', display: 'block', textAlign: 'left' }}>
        <h2>1. Acceptance of Terms</h2>
        <p>By accessing our website or services, you agree to be bound by these terms.</p>
        <h2 style={{ marginTop: '2rem' }}>2. Services</h2>
        <p>Pilatewave AI provides specialized AI consulting, workflow optimization, and custom ML solution development.</p>
        <h2 style={{ marginTop: '2rem' }}>3. Limitation of Liability</h2>
        <p>Pilatewave AI shall not be liable for any indirect or consequential damages arising from the use of our consulting advice or AI implementations.</p>
        <h2 style={{ marginTop: '2rem' }}>4. Governing Law</h2>
        <p>These terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in Bangalore, Karnataka.</p>
      </section>
      <Link to="/" className="btn-primary" style={{ marginTop: '2rem' }}>Back to Home</Link>
    </div>
  </div>
);

const Home = () => {
  const heroRef = useRef(null);
  const partnersRef = useRef(null);

  useEffect(() => {
    // Hero Animation - explicitly animating from 0 to 1 to avoid translucency bugs
    gsap.fromTo(".hero-content > *",
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 1.5,
        stagger: 0.25,
        ease: "power3.out",
        delay: 0.3 // Small delay to ensure everything is ready
      }
    );

    // Partners Nuance Hover Effect - Scroll wave removed as requested
    // Hover logic handled via CSS for better performance and simplicity
  }, []);

  return (
    <div className="smooth-scroll-wrapper">
      {/* Hero Section */}
      <section ref={heroRef} id="hero" style={{ overflow: 'hidden', position: 'relative' }}>
        <video
          autoPlay
          loop
          muted
          playsInline
          className="bg-video"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '100vw',
            height: '100vh',
            objectFit: 'cover',
            transform: 'translate(-50%, -50%)',
            zIndex: -1,
            opacity: 0.5
          }}
        >
          <source src="/hero_video.mp4" type="video/mp4" />
          <img src="/hero_fallback.png" alt="Neural Wave Background" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </video>

        {/* Dark overlay for text contrast */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.7) 100%)',
          zIndex: 0
        }} />

        <div className="hero-content" style={{ textAlign: 'center', position: 'relative', zIndex: 1, padding: '0 2rem' }}>
          <h1 className="hero-title" style={{
            textShadow: '0 0 50px rgba(0,0,0,0.9), 0 0 100px rgba(147, 51, 234, 0.4)',
            color: '#ffffff',
            fontWeight: 900
          }}>
            <span>PI</span><span>LATE</span><span>WAVE</span><br />
            <span className="accent-text">AI</span>
          </h1>
          <p style={{
            marginTop: '2.5rem',
            fontSize: '1.65rem',
            color: '#ffffff',
            maxWidth: '850px',
            margin: '2.5rem auto 0',
            lineHeight: '1.6',
            fontWeight: 700,
            textShadow: '0 2px 30px rgba(0,0,0,1), 0 0 10px rgba(0,0,0,0.8)'
          }}>
            We build AI products for storytelling and shopping. Istories helps you create movies with AI, and Glamup helps shoppers find lifestyle products by meaning.
          </p>
          <div style={{ marginTop: '3.5rem', display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
            <a href="#products" className="btn-primary">See Our Products</a>
            <a href="#mission" className="btn-primary" style={{ background: 'transparent', border: '2px solid var(--accent-color)', color: 'var(--accent-color)' }}>Our Mission</a>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section id="mission" style={{ background: 'linear-gradient(to bottom, #000, #0a0a0a)' }}>
        <div style={{ maxWidth: '900px', textAlign: 'center' }}>
          <span className="caption">Our Vision</span>
          <h2 style={{ fontSize: '4.5rem', marginBottom: '2.5rem', fontWeight: 900 }}>Scaling <span className="accent-text">Intelligence</span></h2>
          <p style={{ fontSize: '1.35rem', color: '#ffffff', lineHeight: '1.8', marginBottom: '2rem', fontWeight: 500 }}>
            Our mission is to turn advanced AI into products people can use to make things and find things, without needing to know how the models work.
          </p>
          <p style={{ fontSize: '1.25rem', color: '#ccc', lineHeight: '1.8' }}>
            We are starting with two: Istories for movie creation, and Glamup for lifestyle shopping.
          </p>
        </div>
      </section>

      {/* Products Section */}
      <section id="products">
        <span className="caption">What We Build</span>
        <h2 style={{ fontSize: '5rem', marginBottom: '5.2rem', textAlign: 'center', fontWeight: 900 }}>Our <span className="accent-text">Products</span></h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', width: '100%', maxWidth: '1200px' }}>
          <div className="glass-card">
            <Clapperboard color="var(--accent-color)" size={48} />
            <h3 style={{ marginTop: '2rem', fontSize: '1.8rem' }}>Istories</h3>
            <p style={{ marginTop: '0.75rem', color: 'var(--accent-color)', fontWeight: 600 }}>The first AI-first movie creation tool</p>
            <p style={{ marginTop: '1.5rem', color: '#ffffff', lineHeight: '1.7', fontWeight: 400 }}>
              Istories puts AI at the centre of making a movie, instead of adding it to a traditional editor.
            </p>
          </div>
          <div className="glass-card">
            <Search color="var(--accent-color)" size={48} />
            <h3 style={{ marginTop: '2rem', fontSize: '1.8rem' }}>Glamup</h3>
            <p style={{ marginTop: '0.75rem', color: 'var(--accent-color)', fontWeight: 600 }}>Semantic search for lifestyle shopping</p>
            <p style={{ marginTop: '1.5rem', color: '#ffffff', lineHeight: '1.7', fontWeight: 400 }}>
              Glamup searches lifestyle e-commerce offerings by meaning, not just keywords. Retailers can also list natively on Glamup, so customers come to them directly.
            </p>
          </div>
        </div>
      </section>

      {/* Partnerships Section */}
      <section ref={partnersRef} id="partners" style={{ position: 'relative', overflow: 'hidden', padding: '10rem 2rem' }}>
        <video
          autoPlay
          loop
          muted
          playsInline
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'translate(-50%, -50%)',
            zIndex: -1,
            opacity: 0.1
          }}
        >
          <source src="/partners_video.mp4" type="video/mp4" />
        </video>
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <span className="caption">Global Ecosystem</span>
          <p style={{ textTransform: 'uppercase', letterSpacing: '0.4em', color: '#eee', marginBottom: '5rem', fontSize: '1.1rem', fontWeight: 600 }}>Powering Next-Gen Solutions With</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '5rem', opacity: 0.8 }}>
            {['GOOGLE', 'AWS', 'NVIDIA', 'OPENAI', 'SPACEX', 'GEMINI'].map((partner) => (
              <span
                key={partner}
                className="partner-name"
                style={{
                  fontSize: '2rem',
                  fontWeight: 800,
                  letterSpacing: '3px',
                  display: 'inline-block',
                  color: '#fff'
                }}
              >
                {partner}
              </span>
            ))}
          </div>
          <p style={{ marginTop: '6rem', color: '#888', fontSize: '1.2rem', maxWidth: '750px', margin: '6rem auto 0', lineHeight: '1.7' }}>
            We leverage advanced models like GPT and PaLM, partnering with industry leaders to automate tasks and optimize global operations.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact">
        <div className="glass-card" style={{ maxWidth: '850px', width: '100%', textAlign: 'center', padding: '5rem 3rem' }}>
          <Mail color="var(--accent-color)" size={56} style={{ margin: '0 auto' }} />
          <h2 style={{ marginTop: '2.5rem', fontSize: '3rem' }}>Ready to <span className="accent-text">Wave</span> into AI?</h2>
          <p style={{ marginTop: '1.5rem', color: '#aaa', fontSize: '1.1rem' }}>Join our newsletter for weekly insights on how private, secure AI can transform your business trajectory.</p>
          <form style={{ marginTop: '3rem', display: 'flex', gap: '0.75rem', maxWidth: '500px', margin: '3rem auto 0' }} onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Enter your business email"
              style={{ flex: 1, padding: '1.25rem 1.5rem', borderRadius: '100px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.03)', color: '#fff', fontSize: '1rem' }}
            />
            <button className="btn-primary" style={{ border: 'none', cursor: 'pointer' }}>
              <span className="dot"></span>
              Join Now
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer" style={{ background: '#000' }}>
        <div style={{ marginBottom: '3rem' }}>
          <p style={{ fontWeight: 800, color: '#fff', fontSize: '1.2rem', letterSpacing: '1px' }}>PILATEWAVEAI SOFTWARES (OPC) PRIVATE LIMITED</p>
          <p style={{ marginTop: '0.75rem', color: 'var(--accent-color)', fontWeight: 600 }}>CIN: U62099KA2024OPC184239</p>
          <p style={{ marginTop: '0.5rem', fontSize: '1rem' }}>26/C, Electronics City, Hosur Road Phase 1, Bangalore - 560100, KA, India</p>
        </div>
        <div className="legal-links">
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-of-service">Terms of Service</Link>
          <a href="mailto:contact@pilatewave.ai">contact@pilatewave.ai</a>
        </div>
        <p style={{ marginTop: '4rem', opacity: 0.3 }}>&copy; 2026 PilatewaveAI. All rights reserved.</p>
      </footer>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <div className="nav-bar">
        <Link to="/" style={{ textDecoration: 'none', color: '#fff', fontWeight: 900, fontSize: '1.6rem', letterSpacing: '2.5px' }}>
          P<span style={{ color: 'var(--accent-color)' }}>W</span>AI
        </Link>
        <div className="nav-links">
          <a href="#products" className="nav-link">Products</a>
          <a href="#partners" className="nav-link">Partners</a>
          <a href="#contact" className="nav-link">Contact</a>
        </div>
      </div>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
      </Routes>
    </Router>
  );
};

export default App;
