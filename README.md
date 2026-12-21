# World Life Simulator

A multi-page, mobile-friendly Nigerian life-simulation game prototype.

## Pages
- `index.html` — opening / loading screen
- `login.html` — local guest entry (no online account system yet)
- `character.html` — character and starting city setup
- `dashboard.html` — game hub
- `world.html` — first 3D city exploration prototype
- `jobs.html`, `business.html`, `property.html`, `government.html` — separate feature pages
- `profile.html`, `settings.html` — player profile and settings

## Assets
- `assets/css/` — page styles
- `assets/js/` — page logic

## Current build: 0.1
The first city prototype uses Three.js from jsDelivr. Movement works with WASD / arrow keys on desktop and on-screen controls on touch devices. Player setup is stored in browser localStorage on the current device only.

## Important limitations
This is an early single-player prototype. Online accounts, multiplayer networking, cloud saves, vehicles, jobs, economy, elections and property ownership are not implemented yet. Those require a secure backend and will be developed as separate milestones.

## Run
Open `index.html` using GitHub Pages or another static host. Internet access is required to load the Three.js module from jsDelivr.