# Fischer Labs landing page

**Live site (Vercel):** https://fischer-labs.vercel.app
**GitHub Pages:** https://yashrajtiwari003-boop.github.io/Fischer-Labs-Frontend/

React + Vite. Requires Node 20.19+ (or 22.12+).

    npm install
    npm run dev       # http://localhost:5173
    npm run build     # production build in dist/
    npm run preview

- Desktop layout scales from the 1600x900 reference (`--u`); below 900px it stacks.
- Logo, orbit and streaks are original SVG; the sphere passes in front of and behind the F.
- Motion is CSS + requestAnimationFrame (Framer Motion was not needed). Reduced motion is respected.
- Nav links jump to on-page items; replace the hrefs when real pages exist.
