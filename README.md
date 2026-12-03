# 3D Creative Developer Portfolio (React + Three.js + GLSL)

An interactive 3D portfolio built with **React 19**, **TypeScript**, **Three.js**, **custom GLSL shaders**, and **Tailwind CSS**—engineered for 60 FPS performance and free static hosting on **Netlify** via **GitHub**.

## Highlights
- **5 Procedural Composite 3D Models**: Aether Core, Chronos Acoustic Synthesizer, AeroVane Telemetry Drone, Lumina Shader Terrain, and Monolith Spatial Pavilion (zero external `.glb` downloads).
- **Custom GLSL Shaders**: Vertex displacement wave noise, pointer-reactive ripples, Fresnel rim iridescence, and anti-aliased `fwidth()` topographic contour isolines.
- **Scroll Choreography & 3D Inspector**: Smooth damped scroll-triggered camera & model motion plus a full-viewport OrbitControls Inspector with Exploded View and raycasted part labels.
- **Performance Optimizations**: `InstancedMesh`, pre-allocated math vectors (zero GC in render loop), `PMREMGenerator` studio environment, software-WebGL adaptive frame pacing, and Vite chunk splitting.

## Local Development
```bash
npm install
npm run dev
```

## Push to GitHub
```bash
git init
git add .
git commit -m "Initial 3D portfolio release"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Free Deployment on Netlify
1. Log in to [Netlify](https://app.netlify.com/) and click **Add new site -> Import an existing project**.
2. Connect your GitHub repository.
3. Netlify automatically detects `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Click **Deploy site**. Your portfolio is live on a free `*.netlify.app` URL with automatic deploys on every GitHub push.
