# Section & Code-Level Editing Guide

Every section is implemented as an independent React/TypeScript component with clear section comments and unique HTML IDs.

| Section | Section ID | Component File | Admin Edit Path |
| --- | --- | --- | --- |
| Header & Top Bar | `site-header` | `components/sections/HeaderNav.tsx` | Admin → Navigation / Contact Info |
| Hero Banner | `home-hero` | `components/sections/HeroSection.tsx` | Admin → Home Page |
| Courses Grid & Modal | `courses` | `components/sections/CoursesSection.tsx` | Admin → Courses |
| About Us | `about` | `components/sections/AboutSection.tsx` | Admin → About Us |
| Special 1+1 Offer | `offers` | `components/sections/OfferSection.tsx` | Admin → 1+1 Offer |
| Our Features | `features` | `components/sections/FeaturesSection.tsx` | Admin → Features |
| Our Gallery & Lightbox | `gallery` | `components/sections/GallerySection.tsx` | Admin → Gallery |
| Student Testimonials | `testimonials` | `components/sections/TestimonialsSection.tsx` | Admin → Testimonials |
| Contact & Enquiry Form | `contact` | `components/sections/ContactSection.tsx` | Admin → Contact Info |
| Footer & Contact Strip | `site-footer` | `components/sections/FooterSection.tsx` | Admin → Footer / Contact Info |

## Central Configuration & Styles

- **Central Defaults**: `src/config/siteConfig.ts` (phone, WhatsApp number, address, Google Maps URL, logo & default image paths). Database-managed published content always overrides these defaults.
- **Design Tokens & Animations**: `app/globals.css` (navy/royal/electric/purple/gold palette variables, shine sweep keyframes, intensity/speed presets, and `prefers-reduced-motion` rules).
- **Default Course & Content Seed**: `lib/default-content.ts`.
