// Scroll-based GIF animation controller
class ScrollGifController {
    constructor() {
        this.gifElement = document.getElementById('heroGif');
        this.canvas = document.getElementById('gifCanvas');
        this.ctx = this.canvas.getContext('2d');
        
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
                console.warn('Hero image failed to load. Please ensure hero.gif exists in the project root.');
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
        this.videoElement.style.maxWidth = '100%';
        this.videoElement.style.maxHeight = '100%';
        this.videoElement.style.width = 'auto';
        this.videoElement.style.height = 'auto';
        this.videoElement.style.objectFit = 'contain';
        this.videoElement.style.display = 'block';
        
        // Replace img with video
        this.gifElement.parentNode.insertBefore(this.videoElement, this.gifElement);
        this.gifElement.style.display = 'none';
        
        // Update reference
        this.gifElement = this.videoElement;
        
        // Load video and set up event listeners
        this.videoElement.addEventListener('loadedmetadata', () => {
            this.videoElement.currentTime = 0;
        });
        
        this.videoElement.load();
    }
    
    setupGif() {
        // For GIFs, we'll use a technique to control playback
        // Note: True rewind requires video format for best results
        this.gifElement.style.imageRendering = 'auto';
    }
    
    handleScroll() {
        const currentScrollY = window.scrollY;
        const scrollDelta = currentScrollY - this.lastScrollY;
        
        // Determine scroll direction
        if (scrollDelta > 0) {
            this.scrollDirection = 1; // Scrolling down
        } else if (scrollDelta < 0) {
            this.scrollDirection = -1; // Scrolling up
        }
        
        // Calculate scroll progress (0 to 1)
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const scrollProgress = Math.max(0, Math.min(1, currentScrollY / maxScroll));
        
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
        
        // Set video time based on scroll progress for precise control
        const targetTime = scrollProgress * this.videoElement.duration;
        this.videoElement.currentTime = targetTime;
        
        // Set playback rate based on scroll direction and speed for smooth animation
        const baseRate = 0.3;
        const scrollSpeed = Math.min(Math.abs(scrollDelta) * 0.02, 1.5);
        
        if (Math.abs(scrollDelta) > 1) {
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
            // Minimal scroll - slow down
            this.videoElement.playbackRate = 0.1;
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

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new ScrollGifController();
    });
} else {
    new ScrollGifController();
}
