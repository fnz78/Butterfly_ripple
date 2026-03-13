import React, { useEffect, useRef } from 'react';

// --- Utility Functions ---
const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;
const degreesToRads = (deg: number) => (deg * Math.PI) / 180.0;

// --- Classes ---

class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  offset: number;

  constructor(x: number, y: number, color: string, speed: number = 1, angle?: number) {
    this.x = x;
    this.y = y;
    const a = angle !== undefined ? angle : Math.random() * Math.PI * 2;
    const s = Math.random() * speed;
    this.vx = Math.cos(a) * s;
    this.vy = Math.sin(a) * s;
    this.life = 1;
    this.maxLife = randomRange(50, 100);
    this.size = randomRange(1, 3);
    this.color = color;
    this.alpha = 1;
    this.decay = randomRange(0.01, 0.03);
    this.offset = Math.random() * 100; // Random offset for organic movement
  }

  update() {
    // Introduce organic drift using sine/cosine waves based on life and offset
    this.vx += Math.sin(this.life * 15 + this.offset) * 0.05;
    this.vy += Math.cos(this.life * 10 + this.offset) * 0.05;
    
    // Slight upward buoyancy
    this.vy -= 0.015;

    this.x += this.vx;
    this.y += this.vy;
    
    // Fluid drag (less linear feeling)
    this.vx *= 0.94;
    this.vy *= 0.94;
    
    this.life -= this.decay;
    
    // Non-linear alpha fade (quadratic easing for smoother disappearance)
    this.alpha = Math.max(0, this.life * this.life);
    
    this.size *= 0.97; // Shrink over time
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.alpha <= 0.01) return;
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

class Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  hue: number;
  life: number;

  constructor(x: number, y: number, hue: number) {
    this.x = x;
    this.y = y;
    this.radius = 0;
    this.maxRadius = randomRange(100, 250);
    this.alpha = 0.6;
    this.hue = hue;
    this.life = 0;
  }

  update() {
    this.radius += (this.maxRadius - this.radius) * 0.04;
    this.alpha -= 0.008;
    this.life++;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.alpha <= 0) return;
    ctx.save();
    
    // Pulsing factor between 0.8 and 1.2
    const pulse = Math.sin(this.life * 0.15) * 0.2 + 1;
    
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    
    // Add a subtle shadow glow that pulses
    ctx.shadowBlur = 20 * pulse;
    ctx.shadowColor = `hsla(${this.hue}, 80%, 60%, ${this.alpha * pulse})`;
    
    // Create a glowing ring effect
    const gradient = ctx.createRadialGradient(this.x, this.y, this.radius * 0.6, this.x, this.y, this.radius);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(0.5, `hsla(${this.hue}, 70%, 60%, ${this.alpha * 0.4 * pulse})`);
    gradient.addColorStop(1, `hsla(${this.hue}, 90%, 80%, 0)`);
    
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();
  }
}

class Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  hue: number;
  scale: number;
  wingAngle: number;
  flapSpeed: number;
  dissolving: boolean;
  particles: Particle[];
  targetY: number;

  constructor(x: number, y: number, hue: number) {
    this.x = x;
    this.y = y;
    this.vx = randomRange(-0.5, 0.5);
    this.vy = randomRange(-0.5, -1.5); // Initial upward drift
    this.targetY = y - randomRange(50, 150);
    this.life = 0;
    this.hue = hue;
    this.scale = 0;
    this.wingAngle = 0;
    this.flapSpeed = 0.15;
    this.dissolving = false;
    this.particles = [];
  }

  update() {
    this.life++;

    if (!this.dissolving) {
      // Emergence
      if (this.scale < 1) {
        this.scale += (1 - this.scale) * 0.05;
      }

      // Movement
      this.x += this.vx + Math.sin(this.life * 0.05) * 0.5; // Meander
      this.y += this.vy;
      this.vy *= 0.98; // Slow down upward drift

      // Flapping
      this.wingAngle += this.flapSpeed;

      // Trail particles
      if (this.life % 5 === 0) {
        this.particles.push(new Particle(this.x, this.y, `hsla(${this.hue}, 80%, 70%, 0.5)`, 0.5));
      }

      // Start dissolving
      if (this.life > 120) {
        this.dissolve();
      }
    } else {
      // Dissolve phase: update particles
      this.particles.forEach(p => p.update());
      this.particles = this.particles.filter(p => p.alpha > 0.01);
    }
  }

  dissolve() {
    this.dissolving = true;
    // Burst into particles
    const particleCount = 40;
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount;
      const speed = randomRange(1, 3);
      const p = new Particle(this.x, this.y, `hsla(${this.hue}, 90%, 80%, 1)`, speed, angle);
      this.particles.push(p);
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    // Draw particles (trail or explosion)
    this.particles.forEach(p => p.draw(ctx));

    if (this.dissolving) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.scale, this.scale);
    
    // Glow
    ctx.shadowBlur = 30;
    ctx.shadowColor = `hsla(${this.hue}, 90%, 65%, 0.7)`;
    
    const flap = Math.sin(this.wingAngle);
    const absFlap = Math.max(Math.abs(flap), 0.05); // Keep a sliver of wing visible
    
    // Draw Body
    ctx.fillStyle = `hsla(${this.hue}, 20%, 95%, 0.9)`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.2, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw Antennae
    ctx.strokeStyle = `hsla(${this.hue}, 20%, 95%, 0.5)`;
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.quadraticCurveTo(-5, -14, -7, -11);
    ctx.moveTo(0, -5);
    ctx.quadraticCurveTo(5, -14, 7, -11);
    ctx.stroke();

    // Wing Gradients
    const wingGradient = ctx.createLinearGradient(0, -25, 0, 35);
    wingGradient.addColorStop(0, `hsla(${this.hue}, 100%, 95%, 0.7)`);
    wingGradient.addColorStop(0.4, `hsla(${this.hue + 15}, 90%, 75%, 0.4)`);
    wingGradient.addColorStop(1, `hsla(${this.hue - 15}, 80%, 60%, 0.05)`);

    const edgeGradient = ctx.createLinearGradient(0, -25, 0, 35);
    edgeGradient.addColorStop(0, `hsla(${this.hue + 30}, 100%, 95%, 0.8)`);
    edgeGradient.addColorStop(1, `hsla(${this.hue}, 100%, 70%, 0.1)`);

    ctx.fillStyle = wingGradient;
    ctx.strokeStyle = edgeGradient;
    ctx.lineWidth = 0.8;

    const drawWing = (side: 1 | -1) => {
      ctx.save();
      ctx.scale(side * absFlap, 1);
      ctx.rotate(degreesToRads(side * 10));

      // Forewing
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(15, -35, 42, -25, 38, -5);
      ctx.bezierCurveTo(35, 12, 15, 8, 0, 2);
      ctx.fill();
      ctx.stroke();

      // Hindwing
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(15, 8, 26, 22, 18, 38);
      ctx.bezierCurveTo(10, 45, 4, 25, 0, 6);
      ctx.fill();
      ctx.stroke();

      // Inner wing details (delicate veins)
      ctx.strokeStyle = `hsla(${this.hue}, 100%, 95%, 0.3)`;
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.quadraticCurveTo(18, -18, 32, -12);
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(14, 15, 16, 28);
      ctx.stroke();

      ctx.restore();
    };

    drawWing(-1); // Left Wing
    drawWing(1);  // Right Wing

    ctx.restore();
  }
}

// --- Audio System ---
const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
let audioCtx: AudioContext | null = null;

const playSound = (hue: number) => {
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  // Map hue to frequency safely (Hue ranges from ~180 to 320)
  const freq = 200 + ((hue - 180) / 140) * 400;
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.5, audioCtx.currentTime + 1.5);
  
  gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.start();
  osc.stop(audioCtx.currentTime + 1.5);
};

// --- Component ---

const ButterflyCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const ripplesRef = useRef<Ripple[]>([]);
  const butterfliesRef = useRef<Butterfly[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const lastPosRef = useRef<{x: number, y: number} | null>(null);
  const lastTimeRef = useRef<number>(0);
  
  // Handle high-DPI displays
  const setupCanvas = (canvas: HTMLCanvasElement) => {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.scale(dpr, dpr);
    
    return { width: rect.width, height: rect.height };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let { width, height } = setupCanvas(canvas);

    const handleResize = () => {
      if (canvas) {
        const dims = setupCanvas(canvas);
        width = dims.width;
        height = dims.height;
      }
    };
    window.addEventListener('resize', handleResize);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      // Clear with slight fade for trails? No, prompt asks for clean clear or specific trails.
      // Let's do a full clear but maybe with a very slight trail effect if desired.
      // For now, full clear to keep it crisp as per "minimalist" prompt.
      ctx.clearRect(0, 0, width, height);
      
      // Background (if not handled by CSS) - handled by CSS in parent, but canvas is transparent?
      // Actually, let's fill with a very low opacity black to create trails if we wanted, 
      // but the prompt asks for "Particle trails", not screen trails.
      // So we rely on the Particle class for trails.
      
      // Global composite for glow
      ctx.globalCompositeOperation = 'lighter';

      // Update & Draw Ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const ripple = ripplesRef.current[i];
        ripple.update();
        ripple.draw(ctx);
        if (ripple.alpha <= 0) {
          ripplesRef.current.splice(i, 1);
        }
      }

      // Update & Draw Butterflies
      for (let i = butterfliesRef.current.length - 1; i >= 0; i--) {
        const b = butterfliesRef.current[i];
        b.update();
        b.draw(ctx);
        // Remove if dissolved and no particles left
        if (b.dissolving && b.particles.length === 0) {
          butterfliesRef.current.splice(i, 1);
        }
      }

      // Update & Draw Global Particles (Streak)
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.update();
        p.draw(ctx);
        if (p.alpha <= 0.01) {
          particlesRef.current.splice(i, 1);
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  const spawn = (x: number, y: number) => {
    // 15% chance for cyan highlight (hue 180-210), otherwise purple-pink (260-320)
    const isCyan = Math.random() > 0.85;
    const hue = isCyan ? randomRange(180, 210) : randomRange(260, 320);
    
    ripplesRef.current.push(new Ripple(x, y, hue));
    butterfliesRef.current.push(new Butterfly(x, y, hue));
    playSound(hue);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    spawn(e.clientX, e.clientY);
    lastPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    // Continuous flow mode if button is pressed
    if (e.buttons > 0) {
      const x = e.clientX;
      const y = e.clientY;
      
      const isCyan = Math.random() > 0.85;
      const hue = isCyan ? randomRange(180, 210) : randomRange(260, 320);

      // Create fluid light streak
      for (let i = 0; i < 3; i++) {
        particlesRef.current.push(
          new Particle(
            x + randomRange(-15, 15), 
            y + randomRange(-15, 15), 
            `hsla(${hue}, 90%, 80%, 0.8)`, 
            randomRange(0.5, 2)
          )
        );
      }

      if (lastPosRef.current) {
        const dx = x - lastPosRef.current.x;
        const dy = y - lastPosRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > 60) { // Spawn butterfly every 60px to avoid clutter
          butterfliesRef.current.push(new Butterfly(x, y, hue));
          
          const now = Date.now();
          if (now - lastTimeRef.current > 150) {
            playSound(hue);
            lastTimeRef.current = now;
          }
          lastPosRef.current = { x, y };
        }
      } else {
        lastPosRef.current = { x, y };
      }
    }
  };

  const handlePointerUp = () => {
    lastPosRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full touch-none cursor-pointer"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ background: 'transparent' }} // Let parent bg show through
    />
  );
};

export default ButterflyCanvas;

