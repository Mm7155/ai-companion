
import React, { useRef, useEffect } from 'react';

interface ParticlesProps {
  type: 'hearts' | 'stars' | 'sparkles' | 'snow' | 'bubbles' | 'confetti' | 'rain';
  active: boolean;
}

export const Particles: React.FC<ParticlesProps> = ({ type, active }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resize);
    resize();

    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
      color: string;
      rotation: number;
      rotationSpeed: number;

      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 5 + 1; // Base size
        this.speedX = Math.random() * 1 - 0.5;
        this.speedY = Math.random() * 1 - 0.5;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 2 - 1;
        
        // Custom physics based on type
        if (type === 'snow' || type === 'bubbles') {
          this.speedY = Math.random() * 1 + 0.5; // Fall/rise
          this.speedX = Math.random() * 0.5 - 0.25;
        } else if (type === 'rain') {
          this.speedY = Math.random() * 10 + 10; // Fast fall
          this.speedX = Math.random() * 0.5 - 0.25;
          this.size = Math.random() * 15 + 10; // Long streaks
          this.opacity = 0.3;
        } else if (type === 'confetti') {
          this.speedY = Math.random() * 3 + 2; // Fall
          this.speedX = Math.random() * 2 - 1;
          this.rotationSpeed = Math.random() * 10 - 5;
          this.size = Math.random() * 6 + 4;
        }

        // Colors
        if (type === 'hearts') this.color = `255, ${Math.random() * 100 + 100}, 200`;
        else if (type === 'stars') this.color = '255, 255, 200';
        else if (type === 'snow') this.color = '255, 255, 255';
        else if (type === 'bubbles') this.color = '255, 255, 255';
        else if (type === 'rain') this.color = '148, 163, 184'; // Slate-400
        else if (type === 'confetti') {
           const colors = ['239, 68, 68', '59, 130, 246', '34, 197, 94', '234, 179, 8', '168, 85, 247'];
           this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        else this.color = '255, 255, 255'; // Sparkles
      }

      update() {
        this.x += this.speedX;
        
        if (type === 'bubbles') {
            this.y -= this.speedY; // Float up
        } else {
            this.y += this.speedY; // Fall down
        }

        this.rotation += this.rotationSpeed;

        // Wrap around
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        
        if (type === 'bubbles') {
             if (this.y < -20) this.y = canvas.height + 20;
        } else {
             if (this.y > canvas.height + 20) this.y = -20;
        }
      }

      draw() {
        if (!ctx) return;
        ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);

        if (type === 'hearts') {
          const s = this.size;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(-s / 2, -s / 2, -s, s / 3, 0, s);
          ctx.bezierCurveTo(s, s / 3, s / 2, -s / 2, 0, 0);
          ctx.fill();
        } else if (type === 'stars') {
           ctx.font = `${this.size * 2}px serif`;
           ctx.fillText('★', 0, 0);
        } else if (type === 'bubbles') {
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = `rgba(255, 255, 255, ${this.opacity * 1.5})`;
            ctx.stroke();
        } else if (type === 'rain') {
            ctx.fillRect(0, 0, 1, this.size);
        } else if (type === 'confetti') {
            ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size * 0.6);
        } else {
            // Circle/Snow/Sparkle
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
      }
    }

    const init = () => {
      particles = [];
      const count = window.innerWidth < 768 ? 40 : 80;
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [type, active]);

  if (!active) return null;

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 pointer-events-none z-0 opacity-40"
    />
  );
};
