# nc Ritual App - Product Requirements Document

## Original Problem Statement
A web-based multi-sensory visualization and subconscious reprogramming app combining visualization, sound, breathwork, subliminal exposure, reminders, and action planning. Bilingual English/Arabic with RTL support.

## User Personas
1. **Mindfulness Practitioner** - Seeks daily rituals for mental clarity
2. **Goal-Oriented Individual** - Uses visualization for manifestation and goal achievement  
3. **Wellness Enthusiast** - Values breathwork and meditation practices
4. **Spiritual Seeker** - Interested in subconscious reprogramming and affirmations

## Core Requirements (Static)
- Full English/Arabic support with language toggle
- Premium, calm, spiritually-grounded UX
- Smooth animations, no jank
- Data persistence per user
- Safety disclaimers for flashing content

## Architecture
- **Backend**: FastAPI + MongoDB + Emergent Object Storage
- **Frontend**: React + Tailwind CSS + Framer Motion + TSParticles
- **Auth**: JWT-based authentication
- **Theme**: Warm Obsidian & Desert Sand (dark organic)

## What's Been Implemented (Jan 2026)

### Phase 1 - Core Infrastructure ✅
- JWT authentication (register/login)
- MongoDB database models
- Object storage integration for file uploads
- Bilingual support (EN/AR) with RTL

### Phase 2 - Onboarding Flow ✅
- Inner Voice grounding screen with breathing animation
- Wheel of Life assessment with interactive radar chart
- Progressive onboarding phases

### Phase 3 - Vision Boards ✅
- Unlimited vision board creation
- Dashboard with board cards
- Board editor with:
  - Background colors/images
  - Text elements with fonts/colors
  - Image elements (search via Unsplash, upload)
  - Affirmations library (100+ preset EN/AR)
  - Sound layer (zen sounds, Solfeggio frequencies)
- Drag-and-drop element positioning

### Phase 4 - Core Features ✅
- **Take 5 Subliminal Mode**: Flashing images/affirmations at subliminal speed
  - Warning dialog for photosensitive users
  - Session stats (flashes, duration)
- **Box Breathing Module**: 4-phase breathing with animated circle
  - Cycles or duration mode
- **68-Second Manifestation**: Timer with particle effects
  - 17s ignition + 68s manifestation phases
- **Action Planner**: Goal tracking with steps/milestones
  - Target dates, emotional states, quotes
- **Reminders**: In-app reminder system for all features

### Phase 5 - Utilities ✅
- Contact form with 24hr response promise
- Language toggle in sidebar
- Logout functionality
- Rate app placeholder

## Prioritized Backlog

### P0 - Critical (Next Sprint)
- Audio playback for zen sounds and Solfeggio frequencies
- Voice recording upload for vision boards
- Image filters (exposure, saturation)

### P1 - High Priority
- Browser notifications for reminders
- Session history and analytics
- Board sharing functionality
- Export boards as images

### P2 - Medium Priority
- User profile settings
- Custom affirmation creation
- Ambient music library expansion
- Dark/light mode toggle

## Next Action Items
1. Implement audio playback layer for boards
2. Add voice recording feature
3. Build session analytics dashboard
4. Create board export functionality
