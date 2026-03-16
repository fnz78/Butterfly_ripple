# Ethereal Butterfly Canvas

An interactive, generative art experience built with React and HTML5 Canvas. This project creates a serene, glowing environment where users can spawn ethereal butterflies, fluid light trails, and procedural audio chimes through interaction.


## ✨ Features

* **Interactive Canvas:** Click or tap anywhere to spawn a glowing butterfly and a pulsing ripple.
* **Continuous Flow Mode:** Click and drag (or touch and drag) to create a fluid, organic light streak that spawns butterflies along your path.
* **Generative Art:** Butterflies are procedurally drawn using delicate Bezier curves, featuring ethereal gradients and semi-transparent wing veins.
* **Organic Physics:** Particles and light trails use sine/cosine wave math to simulate fluid, organic drift and upward buoyancy.
* **Procedural Audio:** Integrated Web Audio API generates harmonious, generative chimes that map to the hue of the spawned butterflies.
* **Dynamic Color Palette:** Features a mix of deep purples, vibrant pinks, and rare cyan highlights.

## 🛠️ Tech Stack

* React 18
* TypeScript
* Vite
* HTML5 Canvas API
* Web Audio API
* Tailwind CSS

## 🚀 Getting Started

To run this project locally, follow these steps:

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd <your-repo-directory>
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000` (or the port specified in your terminal).

## 🎨 Customization

The core drawing and physics logic is located in `src/components/ButterflyCanvas.tsx`. You can easily tweak:
* **Colors:** Adjust the `hue` ranges in the `handlePointerMove` and `spawn` functions.
* **Physics:** Modify the `Particle` and `Butterfly` update methods to change drag, buoyancy, and flutter speed.
* **Audio:** Tweak the `playSound` function to change the oscillator types or frequency mapping.

## 📄 License

MIT License
