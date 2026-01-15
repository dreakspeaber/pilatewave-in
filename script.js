// Scroll Progress Indicator
class ScrollProgress {
    constructor() {
        this.progressBar = document.getElementById('scrollProgress');
        this.init();
    }
    
    init() {
        window.addEventListener('scroll', () => {
            this.updateProgress();
        }, { passive: true });
        this.updateProgress();
    }
    
    updateProgress() {
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const scrollTop = window.scrollY;
        const scrollPercent = (scrollTop / (documentHeight - windowHeight)) * 100;
        this.progressBar.style.width = Math.min(100, Math.max(0, scrollPercent)) + '%';
    }
}

// Intersection Observer for Scroll Animations
class ScrollAnimations {
    constructor() {
        this.observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                    // Don't unobserve to allow re-animation on scroll back
                }
            });
        }, this.observerOptions);
        this.init();
    }
    
    init() {
        // Observe all elements with data-animate attribute
        document.querySelectorAll('[data-animate]').forEach(el => {
            this.observer.observe(el);
        });
        
        // Observe section titles and descriptions
        document.querySelectorAll('.section-title, .section-title-large, .section-description, .cta-link, .cta-title, .cta-button, .stat-item, .philosophy-text').forEach(el => {
            this.observer.observe(el);
        });
    }
}

// Number Counter Animation
class NumberCounter {
    constructor() {
        this.counters = document.querySelectorAll('.stat-number');
        this.init();
    }
    
    init() {
        this.counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            const duration = 2000; // 2 seconds
            const increment = target / (duration / 16); // 60fps
            let current = 0;
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !counter.classList.contains('counted')) {
                        counter.classList.add('counted');
                        const updateCounter = () => {
                            current += increment;
                            if (current < target) {
                                counter.textContent = Math.floor(current);
                                requestAnimationFrame(updateCounter);
                            } else {
                                counter.textContent = target;
                            }
                        };
                        updateCounter();
                        observer.unobserve(counter);
                    }
                });
            }, { threshold: 0.5 });
            
            observer.observe(counter);
        });
    }
}

// Scroll-based GIF/Video animation controller
class ScrollGifController {
    constructor() {
        this.gifElement = document.getElementById('heroGif');
        if (!this.gifElement) return;
        
        this.canvas = document.getElementById('gifCanvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        
        this.lastScrollY = window.scrollY;
        this.scrollDirection = 0; // 1 for down, -1 for up
        this.isVideo = false;
        this.videoElement = null;
        this.rafId = null;
        
        this.init();
    }
    
    init() {
        // Wait for image to load
        if (this.gifElement.complete) {
            this.checkMediaType();
        } else {
            this.gifElement.addEventListener('load', () => this.checkMediaType());
            this.gifElement.addEventListener('error', () => {
                console.warn('Hero image failed to load.');
            });
        }
        
        // Set up scroll listener with throttling
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    this.handleScroll();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
        
        // Handle window resize
        window.addEventListener('resize', () => this.handleResize());
        
        // Initial setup
        this.handleResize();
    }
    
    checkMediaType() {
        const src = this.gifElement.src;
        
        // If it's a video file, create a video element instead
        if (src.match(/\.(mp4|webm|ogg)$/i)) {
            this.isVideo = true;
            this.setupVideo();
        } else {
            // For GIFs, we'll use a canvas-based approach
            this.setupGif();
        }
    }
    
    setupVideo() {
        // Create video element
        this.videoElement = document.createElement('video');
        this.videoElement.src = this.gifElement.src;
        this.videoElement.loop = true;
        this.videoElement.muted = true;
        this.videoElement.playsInline = true;
        this.videoElement.style.cssText = this.gifElement.style.cssText;
        this.videoElement.style.width = '100%';
        this.videoElement.style.height = '100%';
        this.videoElement.style.objectFit = 'cover';
        this.videoElement.style.display = 'block';
        this.videoElement.style.position = 'absolute';
        this.videoElement.style.top = '0';
        this.videoElement.style.left = '0';
        
        // Replace img with video
        this.gifElement.parentNode.insertBefore(this.videoElement, this.gifElement);
        this.gifElement.style.display = 'none';
        
        // Update reference
        this.gifElement = this.videoElement;
        
        // Load video and set up event listeners - DO NOT auto-play
        this.videoElement.addEventListener('loadedmetadata', () => {
            this.videoElement.currentTime = 0;
            // Keep video paused until user scrolls
            this.videoElement.pause();
        });
        
        this.videoElement.load();
        // Ensure video starts paused
        this.videoElement.pause();
    }
    
    setupGif() {
        // For GIFs, we'll use a technique to control playback
        // Note: True rewind requires video format for best results
        this.gifElement.style.imageRendering = 'auto';
    }
    
    handleScroll() {
        const currentScrollY = window.scrollY;
        const scrollDelta = currentScrollY - this.lastScrollY;
        
        // Only control video/GIF if we're in the hero section area
        const heroSection = document.querySelector('.hero-section');
        if (!heroSection) return;
        
        const heroHeight = heroSection.offsetHeight;
        if (currentScrollY > heroHeight) {
            // Pause video when scrolled past hero
            if (this.isVideo && this.videoElement) {
                this.videoElement.pause();
            }
            return;
        }
        
        // Determine scroll direction
        if (scrollDelta > 0) {
            this.scrollDirection = 1; // Scrolling down
        } else if (scrollDelta < 0) {
            this.scrollDirection = -1; // Scrolling up
        }
        
        // Calculate scroll progress within hero section (0 to 1)
        const scrollProgress = Math.max(0, Math.min(1, currentScrollY / heroHeight));
        
        if (this.isVideo && this.videoElement) {
            this.controlVideo(scrollDelta, scrollProgress);
        } else {
            this.controlGif(scrollDelta, scrollProgress);
        }
        
        this.lastScrollY = currentScrollY;
    }
    
    controlVideo(scrollDelta, scrollProgress) {
        if (!this.videoElement || !this.videoElement.duration) return;
        
        // Cancel any pending animation frame
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
        }
        
        // Only play if user is actively scrolling
        if (Math.abs(scrollDelta) > 0.5) {
            // Set video time based on scroll progress for precise control
            const targetTime = scrollProgress * this.videoElement.duration;
            this.videoElement.currentTime = targetTime;
            
            // Set playback rate based on scroll direction and speed for smooth animation
            const baseRate = 0.5;
            const scrollSpeed = Math.min(Math.abs(scrollDelta) * 0.03, 2);
            
            if (this.scrollDirection > 0) {
                // Scrolling down - play forward
                this.videoElement.playbackRate = baseRate + scrollSpeed;
                if (this.videoElement.paused) {
                    this.videoElement.play().catch(() => {});
                }
            } else {
                // Scrolling up - play backward (rewind)
                this.videoElement.playbackRate = -(baseRate + scrollSpeed);
                if (this.videoElement.paused) {
                    this.videoElement.play().catch(() => {});
                }
            }
        } else {
            // No scroll or minimal scroll - pause the video
            this.videoElement.pause();
        }
    }
    
    controlGif(scrollDelta, scrollProgress) {
        // For GIFs, true rewind isn't possible without frame extraction
        // This approach restarts the GIF on scroll to create animation effect
        // For best results, convert GIF to video format
        
        if (Math.abs(scrollDelta) > 10) {
            // Reload GIF to restart animation
            const currentSrc = this.gifElement.src.split('?')[0];
            const separator = currentSrc.includes('?') ? '&' : '?';
            this.gifElement.src = currentSrc + separator + 't=' + Date.now();
        }
    }
    
    handleResize() {
        // Adjust canvas size if needed
        if (this.canvas && !this.isVideo) {
            const rect = this.gifElement.getBoundingClientRect();
            this.canvas.width = rect.width;
            this.canvas.height = rect.height;
        }
    }
}

// Smooth scroll for anchor links
class SmoothScroll {
    constructor() {
        this.init();
    }
    
    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#') return;
                
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const offsetTop = target.offsetTop - 100; // Account for fixed nav
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// Parallax effect for hero text
class ParallaxHero {
    constructor() {
        this.heroText = document.querySelector('.hero-text-overlay');
        this.init();
    }
    
    init() {
        if (!this.heroText) return;
        
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            const heroSection = document.querySelector('.hero-section');
            if (!heroSection) return;
            
            const heroHeight = heroSection.offsetHeight;
            if (scrolled < heroHeight) {
                // Parallax effect - text moves slower than scroll
                const parallaxSpeed = 0.5;
                this.heroText.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
                this.heroText.style.opacity = 1 - (scrolled / heroHeight) * 0.8;
            } else {
                this.heroText.style.opacity = '0';
            }
        }, { passive: true });
    }
}

// Premium 3D Blob Element: Organic morphing blob with glassmorphic materials
class Story3D {
    constructor() {
        this.container = document.getElementById('story3D');
        if (!this.container) return;
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.scrollProgress = 0;
        this.currentState = 0; // 0: Fire, 1: Steam Engine, 2: Electrons
        
        // Blob mesh
        this.blob = null;
        this.blobMaterial = null;
        this.blobGeometry = null;
        this.noiseOffsets = [];
        
        // Particle systems
        this.fireParticles = null;
        this.steamParticles = null;
        this.electronParticles = null;
        
        // Mouse interaction
        this.mouseX = 0;
        this.mouseY = 0;
        this.targetRotationX = 0;
        this.targetRotationY = 0;
        
        // Animation properties
        this.time = 0;
        this.morphProgress = 0;
        
        // Piecewise polynomial paths
        this.polynomialPaths = null;
        
        this.init();
    }
    
    // Initialize 3 piecewise 5th degree polynomials for x-y and y-z planes
    initPolynomialPaths() {
        // Define 3 piecewise 5th degree polynomials for X-Y plane
        // Each polynomial: x(t) = a*t^5 + b*t^4 + c*t^3 + d*t^2 + e*t + f
        // t ranges from 0 to 1 for each piece, so total path is t from 0 to 3
        
        // Polynomial 1 (t: 0 to 1) - Fire state: Rising upward curve
        // Conditions: Start at (0, -2), end at (1.5, 0) with smooth transitions
        const xy1 = this.createPolynomial5th(
            0, -2,    // Start position (x, y)
            1.5, 0,   // End position (x, y)
            0.5, 1.5, // Start tangent (dx, dy)
            1, 0.5,   // End tangent (dx, dy)
            0, 0.5,   // Start curvature (d2x, d2y)
            0, -0.5   // End curvature (d2x, d2y)
        );
        
        // Polynomial 2 (t: 1 to 2) - Steam state: Circular/arc motion
        // Conditions: Start at (1.5, 0), end at (0, 2)
        const xy2 = this.createPolynomial5th(
            1.5, 0,   // Start position
            0, 2,     // End position
            1, 0.5,   // Start tangent (matches end of poly 1)
            0, 1,     // End tangent
            0, -0.5,  // Start curvature (matches end of poly 1)
            0, 0.3    // End curvature
        );
        
        // Polynomial 3 (t: 2 to 3) - Electrons state: Descending curve
        // Conditions: Start at (0, 2), end at (-1.5, 0)
        const xy3 = this.createPolynomial5th(
            0, 2,     // Start position
            -1.5, 0,  // End position
            0, 1,     // Start tangent (matches end of poly 2)
            -1, -0.5, // End tangent
            0, 0.3,   // Start curvature (matches end of poly 2)
            0, 0.5    // End curvature
        );
        
        // Define 3 piecewise 5th degree polynomials for Y-Z plane (z as function of y)
        // Actually, for y-z plane, we need z(y) - but let's use parametric z(t) instead
        // Polynomial 1 - Fire: Forward and up (z position)
        const z1 = this.createPolynomial5th(
            -2, -1,   // Start position (y_start, z_start) 
            0, 1.5,   // End position (y_end, z_end)
            1.5, 1,   // Start tangent (dy/ds, dz/ds) where s is parameter
            0.5, 0.8, // End tangent
            0.5, 0,   // Start curvature
            0, -0.3   // End curvature
        );
        
        // Polynomial 2 - Steam: Arc motion (z position)
        const z2 = this.createPolynomial5th(
            0, 1.5,   // Start position
            2, 0,     // End position
            0.5, 0.8, // Start tangent (matches end of poly 1)
            0, 1,     // End tangent
            0, -0.3,  // Start curvature (matches end of poly 1)
            0.3, 0    // End curvature
        );
        
        // Polynomial 3 - Electrons: Descending and forward (z position)
        const z3 = this.createPolynomial5th(
            2, 0,     // Start position
            0, -1.5,  // End position
            0, 1,     // Start tangent (matches end of poly 2)
            -0.5, -0.8, // End tangent
            0.3, 0,   // Start curvature (matches end of poly 2)
            0, 0.3    // End curvature
        );
        
        // For y-z plane, store z polynomial (using y component from createPolynomial5th)
        // The createPolynomial5th returns { x: [...], y: [...] }, we use y component as z coordinate
        const yz1 = { z: z1.y }; // z polynomial coefficients (y component becomes z)
        const yz2 = { z: z2.y };
        const yz3 = { z: z3.y };
        
        this.polynomialPaths = {
            xy: [xy1, xy2, xy3],
            yz: [yz1, yz2, yz3]
        };
    }
    
    // Create a 5th degree polynomial with position, tangent, and curvature constraints
    // Returns coefficients [a, b, c, d, e, f] for x(t) and y(t)
    createPolynomial5th(x0, y0, x1, y1, dx0, dy0, dx1, dy1, d2x0, d2y0, d2x1, d2y1) {
        // For a 5th degree polynomial: f(t) = a*t^5 + b*t^4 + c*t^3 + d*t^2 + e*t + f
        // At t=0: f(0) = f = x0
        // At t=1: f(1) = a + b + c + d + e + f = x1
        // f'(t) = 5a*t^4 + 4b*t^3 + 3c*t^2 + 2d*t + e
        // f'(0) = e = dx0
        // f'(1) = 5a + 4b + 3c + 2d + e = dx1
        // f''(t) = 20a*t^3 + 12b*t^2 + 6c*t + 2d
        // f''(0) = 2d = d2x0, so d = d2x0/2
        // f''(1) = 20a + 12b + 6c + 2d = d2x1
        
        // Solve system of equations:
        // From f(1): a + b + c = x1 - f - d - e = x1 - x0 - d2x0/2 - dx0
        // From f'(1): 5a + 4b + 3c = dx1 - 2d - e = dx1 - d2x0 - dx0
        // From f''(1): 20a + 12b + 6c = d2x1 - 2d = d2x1 - d2x0
        
        // Solving for x component:
        const fx = x0;
        const ex = dx0;
        const dx = d2x0 / 2;
        
        const A = x1 - fx - dx - ex;
        const B = dx1 - d2x0 - ex;
        const C = d2x1 - d2x0;
        
        // Solve: a + b + c = A, 5a + 4b + 3c = B, 20a + 12b + 6c = C
        // From third eq: 20a + 12b + 6c = C => 10a + 6b + 3c = C/2
        // Subtract 3*(first): 10a + 6b + 3c - 3a - 3b - 3c = C/2 - 3A
        // 7a + 3b = C/2 - 3A
        // From second eq: 5a + 4b + 3c = B
        // Subtract 3*(first): 5a + 4b + 3c - 3a - 3b - 3c = B - 3A
        // 2a + b = B - 3A
        // From 2a + b = B - 3A and 7a + 3b = C/2 - 3A:
        // b = B - 3A - 2a
        // 7a + 3(B - 3A - 2a) = C/2 - 3A
        // 7a + 3B - 9A - 6a = C/2 - 3A
        // a = C/2 - 3A - 3B + 9A = C/2 - 3B + 6A
        // Actually, let me solve more systematically...
        
        // Matrix approach:
        // [1  1  1 ] [a]   [A]
        // [5  4  3 ] [b] = [B]
        // [20 12 6] [c]   [C]
        
        // Solving manually:
        // a = 6A - 3B + C/2
        // b = -15A + 7B - C
        // c = 10A - 4B + C/2
        
        const ax = 6 * A - 3 * B + C / 2;
        const bx = -15 * A + 7 * B - C;
        const cx = 10 * A - 4 * B + C / 2;
        
        // Solve for y component similarly
        const fy = y0;
        const ey = dy0;
        const dy = d2y0 / 2;
        
        const Ay = y1 - fy - dy - ey;
        const By = dy1 - d2y0 - ey;
        const Cy = d2y1 - d2y0;
        
        const ay = 6 * Ay - 3 * By + Cy / 2;
        const by = -15 * Ay + 7 * By - Cy;
        const cy = 10 * Ay - 4 * By + Cy / 2;
        
        return {
            x: [ax, bx, cx, dx, ex, fx],
            y: [ay, by, cy, dy, ey, fy]
        };
    }
    
    // Evaluate polynomial at parameter t (0 to 1 for each piece)
    evaluatePolynomial(poly, t) {
        // Clamp t to [0, 1]
        t = Math.max(0, Math.min(1, t));
        // f(t) = a*t^5 + b*t^4 + c*t^3 + d*t^2 + e*t + f
        const t2 = t * t;
        const t3 = t2 * t;
        const t4 = t3 * t;
        const t5 = t4 * t;
        return poly[0] * t5 + poly[1] * t4 + poly[2] * t3 + poly[3] * t2 + poly[4] * t + poly[5];
    }
    
    // Get blob position along polynomial path based on progress (0 to 1 maps to t: 0 to 3)
    getBlobPosition(progress) {
        if (!this.polynomialPaths) return { x: 0, y: 0, z: 0 };
        
        // Map progress (0 to 1) to path parameter t (0 to 3)
        const t = progress * 3;
        
        // Determine which piece (0, 1, or 2) and local parameter within that piece
        const pieceIndex = Math.floor(t);
        const localT = t - pieceIndex;
        
        let polyIndex;
        if (pieceIndex >= 2) {
            polyIndex = 2; // Use last piece for t >= 2
        } else {
            polyIndex = pieceIndex;
        }
        
        const finalT = pieceIndex >= 2 ? Math.min(1, localT + (pieceIndex - 2)) : localT;
        
        // Evaluate x-y plane polynomials
        const xyPoly = this.polynomialPaths.xy[polyIndex];
        const x = this.evaluatePolynomial(xyPoly.x, finalT);
        const y = this.evaluatePolynomial(xyPoly.y, finalT);
        
        // Evaluate y-z plane polynomials (z coordinate)
        const yzPoly = this.polynomialPaths.yz[polyIndex];
        const z = this.evaluatePolynomial(yzPoly.z, finalT); // z polynomial coefficients
        
        // Return position: x from x-y plane, y from x-y plane, z from y-z plane polynomial
        return { x, y, z };
    }
    
    init() {
        if (typeof THREE === 'undefined') {
            console.warn('Three.js not loaded');
            return;
        }
        
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = null;
        
        // Camera setup
        const width = this.container.offsetWidth;
        const height = this.container.offsetHeight;
        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        this.camera.position.set(0, 0, 12);
        
        // Renderer setup - Premium quality
        this.renderer = new THREE.WebGLRenderer({ 
            alpha: true, 
            antialias: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        this.container.appendChild(this.renderer.domElement);
        
        // Premium lighting setup
        this.setupLighting();
        
        // Initialize polynomial paths
        this.initPolynomialPaths();
        
        // Create blob
        this.createBlob();
        
        // Create particle systems
        this.createParticleSystems();
        
        // Scroll listener
        window.addEventListener('scroll', () => {
            this.updateScrollProgress();
        }, { passive: true });
        
        // Mouse interaction
        this.container.addEventListener('mousemove', (e) => {
            const rect = this.container.getBoundingClientRect();
            this.mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            
            this.targetRotationY = this.mouseX * 0.3;
            this.targetRotationX = this.mouseY * 0.3;
        });
        
        // Handle resize
        window.addEventListener('resize', () => this.handleResize());
        
        // Initial update
        this.updateScrollProgress();
        
        // Start animation
        this.animate();
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);
        
        // Main key light (purple/violet)
        const keyLight = new THREE.DirectionalLight(0xc77dff, 1.5);
        keyLight.position.set(5, 8, 5);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 2048;
        keyLight.shadow.mapSize.height = 2048;
        this.scene.add(keyLight);
        this.keyLight = keyLight;
        
        // Fill light
        const fillLight = new THREE.DirectionalLight(0x9d4edd, 0.8);
        fillLight.position.set(-5, 3, -5);
        this.scene.add(fillLight);
        
        // Rim light for premium edge glow
        const rimLight = new THREE.DirectionalLight(0xffffff, 1);
        rimLight.position.set(0, 0, -10);
        this.scene.add(rimLight);
        
        // Point lights for accent
        const pointLight1 = new THREE.PointLight(0xc77dff, 2, 20);
        pointLight1.position.set(8, 8, 8);
        this.scene.add(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0x9d4edd, 2, 20);
        pointLight2.position.set(-8, -8, -8);
        this.scene.add(pointLight2);
    }
    
    updateScrollProgress() {
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const scrollTop = window.scrollY;
        
        // Calculate progress (0 to 1) across the scrollable area
        this.scrollProgress = Math.max(0, Math.min(1, scrollTop / (documentHeight - windowHeight)));
        
        // Determine current state based on scroll
        // 0-0.33: Fire, 0.33-0.66: Steam Engine, 0.66-1: Electrons
        if (this.scrollProgress < 0.33) {
            this.currentState = 0;
            this.morphProgress = this.scrollProgress / 0.33;
            this.updateBlobState(0, this.morphProgress);
        } else if (this.scrollProgress < 0.66) {
            this.currentState = 1;
            this.morphProgress = (this.scrollProgress - 0.33) / 0.33;
            this.updateBlobState(1, this.morphProgress);
        } else {
            this.currentState = 2;
            this.morphProgress = (this.scrollProgress - 0.66) / 0.34;
            this.updateBlobState(2, this.morphProgress);
        }
    }
    
    updateBlobState(state, progress) {
        if (!this.blob) return;
        
        // Update blob material colors based on state
        if (state === 0) {
            // Fire state: Orange/Red/Yellow gradient
            const fireColor = new THREE.Color().lerpColors(
                new THREE.Color(0xff4500), // Orange Red
                new THREE.Color(0xffaa00), // Yellow Orange
                progress
            );
            this.blobMaterial.emissive.copy(fireColor);
            this.blobMaterial.emissiveIntensity = 0.3 + progress * 0.5;
            this.blobMaterial.color.lerp(new THREE.Color(0xff6600), 0.8);
            
            // Show fire particles
            if (this.fireParticles) this.fireParticles.visible = true;
            if (this.steamParticles) this.steamParticles.visible = false;
            if (this.electronParticles) this.electronParticles.visible = false;
            
        } else if (state === 1) {
            // Steam Engine state: Gray/Metallic
            const steamColor = new THREE.Color().lerpColors(
                new THREE.Color(0x666666), // Dark Gray
                new THREE.Color(0x888888), // Light Gray
                progress
            );
            this.blobMaterial.emissive.copy(steamColor);
            this.blobMaterial.emissiveIntensity = 0.1;
            this.blobMaterial.color.lerp(new THREE.Color(0x777777), 0.9);
            
            // Show steam particles
            if (this.fireParticles) this.fireParticles.visible = false;
            if (this.steamParticles) this.steamParticles.visible = true;
            if (this.electronParticles) this.electronParticles.visible = false;
            
        } else if (state === 2) {
            // Electrons state: Purple/Violet
            const electronColor = new THREE.Color().lerpColors(
                new THREE.Color(0x9d4edd), // Purple
                new THREE.Color(0xc77dff), // Violet
                progress
            );
            this.blobMaterial.emissive.copy(electronColor);
            this.blobMaterial.emissiveIntensity = 0.4 + progress * 0.4;
            this.blobMaterial.color.lerp(electronColor, 0.7);
            
            // Show electron particles
            if (this.fireParticles) this.fireParticles.visible = false;
            if (this.steamParticles) this.steamParticles.visible = false;
            if (this.electronParticles) this.electronParticles.visible = true;
        }
        
        // Update blob scale and rotation
        const scale = 0.8 + progress * 0.4;
        this.blob.scale.set(scale, scale, scale);
    }
    
    createBlob() {
        // Create smooth, organic blob using Icosahedron with noise deformation
        const segments = 64; // High detail for smooth surface
        const geometry = new THREE.IcosahedronGeometry(2, segments);
        this.blobGeometry = geometry;
        
        // Store original positions for noise-based deformation
        const positions = geometry.attributes.position;
        const originalPositions = positions.array.slice();
        this.originalPositions = originalPositions;
        
        // Generate random noise offsets for organic deformation
        for (let i = 0; i < positions.count; i++) {
            this.noiseOffsets.push({
                x: Math.random() * 1000,
                y: Math.random() * 1000,
                z: Math.random() * 1000
            });
        }
        
        // Premium glassmorphic material
        this.blobMaterial = new THREE.MeshPhysicalMaterial({
            color: 0xc77dff,
            emissive: 0xc77dff,
            emissiveIntensity: 0.3,
            metalness: 0.7,
            roughness: 0.2,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            transmission: 0.3, // Glass-like transparency
            thickness: 1.0,
            ior: 1.5,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.95
        });
        
        this.blob = new THREE.Mesh(geometry, this.blobMaterial);
        this.blob.castShadow = true;
        this.blob.receiveShadow = true;
        this.scene.add(this.blob);
    }
    
    createParticleSystems() {
        // Fire particles - surround the blob
        const fireCount = 300;
        const fireGeometry = new THREE.BufferGeometry();
        const firePositions = new Float32Array(fireCount * 3);
        const fireColors = new Float32Array(fireCount * 3);
        const fireSizes = new Float32Array(fireCount);
        
        for (let i = 0; i < fireCount; i++) {
            const i3 = i * 3;
            const radius = 3 + Math.random() * 2;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            firePositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            firePositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta) - 1;
            firePositions[i3 + 2] = radius * Math.cos(phi);
            
            // Fire colors: orange/red/yellow gradient
            const fireColor = Math.random();
            if (fireColor < 0.4) {
                fireColors[i3] = 1.0; fireColors[i3 + 1] = 0.4; fireColors[i3 + 2] = 0.0; // Orange
            } else if (fireColor < 0.7) {
                fireColors[i3] = 1.0; fireColors[i3 + 1] = 0.0; fireColors[i3 + 2] = 0.0; // Red
            } else {
                fireColors[i3] = 1.0; fireColors[i3 + 1] = 0.7; fireColors[i3 + 2] = 0.0; // Yellow
            }
            
            fireSizes[i] = Math.random() * 0.4 + 0.2;
        }
        
        fireGeometry.setAttribute('position', new THREE.BufferAttribute(firePositions, 3));
        fireGeometry.setAttribute('color', new THREE.BufferAttribute(fireColors, 3));
        fireGeometry.setAttribute('size', new THREE.BufferAttribute(fireSizes, 1));
        
        const fireMaterial = new THREE.PointsMaterial({
            size: 0.15,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        this.fireParticles = new THREE.Points(fireGeometry, fireMaterial);
        this.fireParticles.visible = false;
        this.scene.add(this.fireParticles);
        
        // Steam particles - flow around the blob
        const steamCount = 200;
        const steamGeometry = new THREE.BufferGeometry();
        const steamPositions = new Float32Array(steamCount * 3);
        const steamColors = new Float32Array(steamCount * 3);
        const steamSizes = new Float32Array(steamCount);
        
        for (let i = 0; i < steamCount; i++) {
            const i3 = i * 3;
            const radius = 3 + Math.random() * 1.5;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            steamPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            steamPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            steamPositions[i3 + 2] = radius * Math.cos(phi);
            
            // Steam colors: white/light gray
            const gray = 0.85 + Math.random() * 0.15;
            steamColors[i3] = gray;
            steamColors[i3 + 1] = gray;
            steamColors[i3 + 2] = gray;
            
            steamSizes[i] = Math.random() * 0.3 + 0.15;
        }
        
        steamGeometry.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
        steamGeometry.setAttribute('color', new THREE.BufferAttribute(steamColors, 3));
        steamGeometry.setAttribute('size', new THREE.BufferAttribute(steamSizes, 1));
        
        const steamMaterial = new THREE.PointsMaterial({
            size: 0.12,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        this.steamParticles = new THREE.Points(steamGeometry, steamMaterial);
        this.steamParticles.visible = false;
        this.scene.add(this.steamParticles);
        
        // Electron particles - flow around the blob
        const electronCount = 400;
        const electronGeometry = new THREE.BufferGeometry();
        const electronPositions = new Float32Array(electronCount * 3);
        const electronColors = new Float32Array(electronCount * 3);
        const electronSizes = new Float32Array(electronCount);
        
        for (let i = 0; i < electronCount; i++) {
            const i3 = i * 3;
            const radius = 3.5 + Math.random() * 2;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            electronPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            electronPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            electronPositions[i3 + 2] = radius * Math.cos(phi);
            
            // Electron colors: purple/violet gradient
            const colorChoice = Math.random();
            if (colorChoice < 0.5) {
                electronColors[i3] = 0.776; electronColors[i3 + 1] = 0.490; electronColors[i3 + 2] = 1.0; // Violet
            } else {
                electronColors[i3] = 0.616; electronColors[i3 + 1] = 0.302; electronColors[i3 + 2] = 0.718; // Purple
            }
            
            electronSizes[i] = Math.random() * 0.15 + 0.1;
        }
        
        electronGeometry.setAttribute('position', new THREE.BufferAttribute(electronPositions, 3));
        electronGeometry.setAttribute('color', new THREE.BufferAttribute(electronColors, 3));
        electronGeometry.setAttribute('size', new THREE.BufferAttribute(electronSizes, 1));
        
        const electronMaterial = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        this.electronParticles = new THREE.Points(electronGeometry, electronMaterial);
        this.electronParticles.visible = false;
        this.scene.add(this.electronParticles);
        
        // Store original positions for animation
        this.fireParticles.userData = { originalPositions: new Float32Array(firePositions) };
        this.steamParticles.userData = { originalPositions: new Float32Array(steamPositions) };
        this.electronParticles.userData = { originalPositions: new Float32Array(electronPositions) };
    }
    
    // Simple noise function for organic deformation
    noise(x, y, z, time) {
        const p = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + time * 0.5);
        return (p * 43758.5453) % 1;
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.time += 0.01;
        const time = this.time;
        
        // Animate blob with organic noise-based deformation
        if (this.blob && this.blobGeometry) {
            const positions = this.blobGeometry.attributes.position.array;
            const originals = this.originalPositions;
            
            // Apply noise-based deformation for organic morphing
            for (let i = 0; i < positions.length; i += 3) {
                const i3 = i;
                const vertexIndex = i3 / 3;
                const offset = this.noiseOffsets[vertexIndex];
                
                // Multi-octave noise for smooth, organic deformation
                const noise1 = this.noise(
                    originals[i3] * 0.5 + offset.x,
                    originals[i3 + 1] * 0.5 + offset.y,
                    originals[i3 + 2] * 0.5 + offset.z,
                    time
                );
                const noise2 = this.noise(
                    originals[i3] * 1.0 + offset.x * 2,
                    originals[i3 + 1] * 1.0 + offset.y * 2,
                    originals[i3 + 2] * 1.0 + offset.z * 2,
                    time * 1.2
                );
                const noise3 = this.noise(
                    originals[i3] * 2.0 + offset.x * 3,
                    originals[i3 + 1] * 2.0 + offset.y * 3,
                    originals[i3 + 2] * 2.0 + offset.z * 3,
                    time * 0.8
                );
                
                // Combine noise layers for organic deformation
                const deformation = (noise1 * 0.5 + noise2 * 0.3 + noise3 * 0.2) * 0.4 - 0.2;
                
                // State-based deformation intensity
                let deformationIntensity = 1.0;
                if (this.currentState === 0) {
                    // Fire: more dynamic, chaotic deformation
                    deformationIntensity = 0.6;
                } else if (this.currentState === 1) {
                    // Steam: more structured, flowing deformation
                    deformationIntensity = 0.4;
                } else {
                    // Electrons: smooth, flowing deformation
                    deformationIntensity = 0.5;
                }
                
                const scale = 1 + deformation * deformationIntensity;
                positions[i3] = originals[i3] * scale;
                positions[i3 + 1] = originals[i3 + 1] * scale;
                positions[i3 + 2] = originals[i3 + 2] * scale;
            }
            
            this.blobGeometry.attributes.position.needsUpdate = true;
            this.blobGeometry.computeVertexNormals(); // Recalculate normals for lighting
            
            // Move blob along polynomial path based on scroll progress
            const blobPosition = this.getBlobPosition(this.scrollProgress);
            this.blob.position.x += (blobPosition.x - this.blob.position.x) * 0.1;
            this.blob.position.y += (blobPosition.y - this.blob.position.y) * 0.1;
            this.blob.position.z += (blobPosition.z - this.blob.position.z) * 0.1;
            
            // Smooth blob rotation based on mouse and state
            this.blob.rotation.y += (this.targetRotationY - this.blob.rotation.y) * 0.05;
            this.blob.rotation.x += (this.targetRotationX - this.blob.rotation.x) * 0.05;
            
            // Add subtle automatic rotation
            this.blob.rotation.z += 0.002;
            
            // Update material properties for dynamic effects
            if (this.blobMaterial) {
                // Pulse emissive intensity
                this.blobMaterial.emissiveIntensity = 
                    this.blobMaterial.emissiveIntensity * 0.95 + 
                    (this.blobMaterial.emissiveIntensity + Math.sin(time * 2) * 0.1) * 0.05;
            }
        }
        
        // Animate fire particles
        if (this.fireParticles && this.fireParticles.visible) {
            const positions = this.fireParticles.geometry.attributes.position.array;
            const originals = this.fireParticles.userData.originalPositions;
            
            for (let i = 0; i < positions.length; i += 3) {
                const i3 = i;
                const particleIndex = i3 / 3;
                
                // Particles flow outward and upward with turbulence
                const angle = time * 0.5 + particleIndex * 0.1;
                const radius = Math.sqrt(
                    originals[i3] ** 2 + 
                    originals[i3 + 1] ** 2 + 
                    originals[i3 + 2] ** 2
                );
                
                // Spherical coordinates for flow
                const theta = Math.atan2(originals[i3 + 1], originals[i3]);
                const phi = Math.acos(originals[i3 + 2] / radius);
                
                // Upward flow with turbulence
                positions[i3] = originals[i3] + Math.sin(angle + theta) * 0.02;
                positions[i3 + 1] = originals[i3 + 1] + 0.03 + Math.sin(time * 2 + particleIndex) * 0.01;
                positions[i3 + 2] = originals[i3 + 2] + Math.cos(angle + phi) * 0.02;
                
                // Reset when too far
                const distance = Math.sqrt(positions[i3] ** 2 + positions[i3 + 1] ** 2 + positions[i3 + 2] ** 2);
                if (distance > 8) {
                    positions[i3] = originals[i3];
                    positions[i3 + 1] = originals[i3 + 1];
                    positions[i3 + 2] = originals[i3 + 2];
                }
            }
            this.fireParticles.geometry.attributes.position.needsUpdate = true;
            this.fireParticles.rotation.y += 0.001;
        }
        
        // Animate steam particles
        if (this.steamParticles && this.steamParticles.visible) {
            const positions = this.steamParticles.geometry.attributes.position.array;
            const originals = this.steamParticles.userData.originalPositions;
            
            for (let i = 0; i < positions.length; i += 3) {
                const i3 = i;
                const particleIndex = i3 / 3;
                
                // Steam flows upward with gentle swirl
                const angle = time * 0.3 + particleIndex * 0.05;
                positions[i3] = originals[i3] + Math.sin(angle) * 0.3;
                positions[i3 + 1] = originals[i3 + 1] + 0.02;
                positions[i3 + 2] = originals[i3 + 2] + Math.cos(angle) * 0.3;
                
                // Reset when too high
                if (positions[i3 + 1] > 6) {
                    positions[i3] = originals[i3];
                    positions[i3 + 1] = originals[i3 + 1];
                    positions[i3 + 2] = originals[i3 + 2];
                }
            }
            this.steamParticles.geometry.attributes.position.needsUpdate = true;
            this.steamParticles.rotation.y += 0.0005;
        }
        
        // Animate electron particles
        if (this.electronParticles && this.electronParticles.visible) {
            const positions = this.electronParticles.geometry.attributes.position.array;
            const originals = this.electronParticles.userData.originalPositions;
            
            for (let i = 0; i < positions.length; i += 3) {
                const i3 = i;
                const particleIndex = i3 / 3;
                
                // Electrons flow in curved paths around the blob
                const angle = time * 1.5 + particleIndex * 0.15;
                const radius = Math.sqrt(
                    originals[i3] ** 2 + 
                    originals[i3 + 1] ** 2 + 
                    originals[i3 + 2] ** 2
                );
                
                const theta = Math.atan2(originals[i3 + 1], originals[i3]);
                const phi = Math.acos(originals[i3 + 2] / radius);
                
                // Circular flow paths
                const flowRadius = 0.4;
                positions[i3] = originals[i3] + Math.cos(angle + theta) * flowRadius;
                positions[i3 + 1] = originals[i3 + 1] + Math.sin(angle + theta) * flowRadius;
                positions[i3 + 2] = originals[i3 + 2] + Math.sin(angle * 1.5 + phi) * flowRadius * 0.5;
            }
            this.electronParticles.geometry.attributes.position.needsUpdate = true;
            this.electronParticles.rotation.y += 0.002;
        }
        
        // Update camera position smoothly
        this.camera.position.x += (this.mouseX * 1.5 - this.camera.position.x) * 0.03;
        this.camera.position.y += (this.mouseY * 1.5 - this.camera.position.y) * 0.03;
        this.camera.lookAt(0, 0, 0);
        
        this.renderer.render(this.scene, this.camera);
    }
    
    handleResize() {
        const width = this.container.offsetWidth;
        const height = this.container.offsetHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }
}

// Initialize all components when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new ScrollProgress();
        new ScrollAnimations();
        new NumberCounter();
        new ScrollGifController();
        new SmoothScroll();
        new ParallaxHero();
        // new Story3D(); // Single cohesive 3D storytelling element - disabled
    });
} else {
    new ScrollProgress();
    new ScrollAnimations();
    new NumberCounter();
    new ScrollGifController();
    new SmoothScroll();
    new ParallaxHero();
    new Story3D(); // Single cohesive 3D storytelling element
}
