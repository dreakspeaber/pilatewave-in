# Implementation Plan - Pilatewave AI Official Website

This plan outlines the design and development of a high-end, smooth-scroll one-page website for Pilatewave AI OPC Pvt Ltd. The site is designed to wow visitors with premium aesthetics and meet all legal requirements for startup credit programs (AWS/GCP).

## User Review Required

> [!IMPORTANT]
> Please review the company incorporation details and address used in the footer and legal pages.
> The proposed design uses **GSAP** and **Three.js** for high-performance animations. Confirm if this tech stack is acceptable or if you prefer a simpler framework.

## Proposed Website Structure (One-Page Navigation)

The website will be a single-page experience with smooth-scroll transitions between sections.

### 1. Hero Section (The "Neural Wave")
- **Visual**: A background 3D particle system or high-quality video/GIF of a fluid neural network.
- **Copy**: "Pilatewave AI: Where Business Meets Private AI."
- **CTAs**: "Explore Services" | "Get Started".

### 2. Mission & Vision
- **Experience**: Scroll-triggered text animations where words "flow" into place as you scroll.
- **Content**: Focusing on specialized AI consulting and optimizing business with private AI.

### 3. Core Services (Horizontal Scroll)
- **AI Efficiency**: Advanced text systems and intelligent data management.
- **Cloud Models**: Secure workflow enhancement for digital documents.
- **AI Consultation**: Tailored strategies for ML and Data Analytics.

### 4. Strategic Partners (Marquee)
- **Visual**: A grayscale static or auto-scrolling marquee of partner logos: Google, AWS, NVIDIA, OpenAI, SpaceX, Gemini.

### 5. Corporate Info & Footer
- **Technical Details**: CIN, Incorporation Date, PAN/TAN.
- **Registered Address**: 26/C, Electronics City, Hosur Road Phase 1, Bangalore.
- **Links**: Privacy Policy (Modal or Separate Page), Terms of Service, Newsletter Signup.

---

## Legal & Compliance (AWS/GCP Ready)

### Privacy Policy Draft
- **Data Collection**: Explicit declaration of what data is collected (e.g., through lead forms).
- **Security**: Mention of "Private AI" focus ensuring data integrity.
- **Contact**: ROHITH S (Director).
- **Compliance**: GDPR/CCPA readiness statements.

### Terms of Service Draft
- **Scope**: Consulting services and AI solution deployment.
- **Liability**: standard limitation clauses.
- **Governance**: Governed by the laws of India (Karnataka jurisdiction).

---

## Proposed Changes

### [Web App Component]

#### [NEW] [index.html](file:///Users/abhijithvk/Desktop/33/cui/client/index.html)
- Main structure with semantic HTML5 tags.
#### [NEW] [styles.css](file:///Users/abhijithvk/Desktop/33/cui/client/src/styles.css)
- Custom CSS with HSL color tokens, dark mode gradients, and glassmorphism utilities.
#### [NEW] [App.tsx](file:///Users/abhijithvk/Desktop/33/cui/client/src/App.tsx)
- React component managing GSAP ScrollTrigger and section transitions.
#### [NEW] [PrivacyPolicy.tsx](file:///Users/abhijithvk/Desktop/33/cui/client/src/pages/PrivacyPolicy.tsx)
- Content page for the Privacy Policy.
#### [NEW] [TermsOfService.tsx](file:///Users/abhijithvk/Desktop/33/cui/client/src/pages/TermsOfService.tsx)
- Content page for the Terms of Service.

## Verification Plan

### Automated Tests
- `npm run lint` to ensure code quality.
- `npm run build` to verify production readiness.

### Manual Verification
- **Visual Check**: Open the site in Chrome/Safari to verify "Smooth Scroll" feels fluid (no jitters).
- **Responsive Check**: Test on mobile view to ensure 3D/Video elements scale down correctly.
- **Legal Check**: Verify all links in the footer correctly navigate to Privacy and ToS pages.
