import { Component, AfterViewInit, OnDestroy, ElementRef, NgZone, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, TranslatePipe, HttpClientModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss'
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  @ViewChild('networkCanvas', { static: false, read: ElementRef }) networkCanvas?: ElementRef<HTMLCanvasElement>;
  private ctx?: CanvasRenderingContext2D | null;
  private rafId: number | null = null;
  private particles: { x: number; y: number; vx: number; vy: number }[] = [];
  private roles = ['Backend', 'Frontend', 'Fullstack'];
  private roleIndex = 0;
  private typingTimer: any;
  private destroy = false;
  private dpr = Math.min(window.devicePixelRatio || 1, 2);
  private density = 0.00012; // particles per pixel^2
  private dprCheckTimer: any;
  private sectionEl?: HTMLElement; // the hero section element we size to
  private resizeObserver?: ResizeObserver;
  private handleWindowResize = () => { this.handleResize(); this.recomputeParticles(this.isMobile()); };
  private isMobile = () => matchMedia('(max-width: 640px)').matches;
  private initialized = false;
  private handleViewportResize = () => { this.initNetwork(); };
  private getSafeDpr() { return Math.max(1, Math.min(window.devicePixelRatio || 1, 2)); }

  constructor(private host: ElementRef, private zone: NgZone) {}

  ngAfterViewInit(): void {
    // Typing effect
    this.startTyping();

    // Canvas network
    const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Determine the section element (component root or a <section class="hero"> wrapper)
    this.sectionEl = (this.host.nativeElement.closest('section.hero') as HTMLElement | null) ?? this.host.nativeElement;
    const canvas = (this.sectionEl ? this.sectionEl.querySelector('canvas.network') : null) as HTMLCanvasElement | null;
    if (!canvas || prefersReduced || !this.sectionEl) {
      return;
    }
    this.networkCanvas = new ElementRef(canvas);
  this.ctx = canvas.getContext('2d');
  this.initNetwork();
    // React to window resizes
    window.addEventListener('resize', this.handleWindowResize);
    // React specifically to zoom via visualViewport when available (Edge/Chrome/FF support varies)
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', this.handleViewportResize);
    }
    // Also observe section size changes that don't fire window resize (e.g., layout shifts, devtools docking)
    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
      this.recomputeParticles(this.isMobile());
    });
    if (this.sectionEl) this.resizeObserver.observe(this.sectionEl);
    canvas.addEventListener('click', this.handleClick);
    // Poll DPR changes to react to browser zoom
    this.dprCheckTimer = setInterval(() => {
      const cur = Math.min(window.devicePixelRatio || 1, 2);
      if (cur !== this.dpr) {
        this.dpr = cur;
        this.initNetwork();
      }
    }, 300);
  }

  scrollTo(id: string, event?: Event) {
    if (event) event.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  ngOnDestroy(): void {
    this.destroy = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleWindowResize);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', this.handleViewportResize);
    }
    const canvas = this.networkCanvas?.nativeElement;
    if (canvas) canvas.removeEventListener('click', this.handleClick);
    if (this.typingTimer) clearTimeout(this.typingTimer);
    if (this.dprCheckTimer) clearInterval(this.dprCheckTimer);
    if (this.resizeObserver && this.sectionEl) this.resizeObserver.unobserve(this.sectionEl);
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }

  private startTyping() {
    const el: HTMLElement | null = this.host.nativeElement.querySelector('.typing .role');
    if (!el) return;
    const loop = () => {
      const word = this.roles[this.roleIndex];
      let i = 0;
      const type = () => {
        if (this.destroy) return;
        const currentWord = this.roles[this.roleIndex];
        el.textContent = currentWord.slice(0, i);
  // Role content updates only; no wrapper to toggle
        i++;
        if (i <= currentWord.length) {
          this.typingTimer = setTimeout(type, 80);
        } else {
          this.typingTimer = setTimeout(erase, 900);
        }
      };
      const erase = () => {
        if (this.destroy) return;
        const current = el.textContent ?? '';
        if (current.length > 0) {
          el.textContent = current.slice(0, -1);
          this.typingTimer = setTimeout(erase, 40);
        } else {
          this.roleIndex = (this.roleIndex + 1) % this.roles.length;
          this.typingTimer = setTimeout(loop, 200);
        }
      };
      type();
    };
    loop();
  }

  private recomputeParticles(isMobile: boolean) {
    const canvas = this.networkCanvas?.nativeElement;
    if (!canvas) return;
    const area = canvas.width * canvas.height / (this.dpr * this.dpr); // back to CSS px area
    const baseDensity = isMobile ? this.density * 0.6 : this.density;
    const desired = Math.max(20, Math.floor(area * baseDensity));
    const diff = Math.abs(desired - this.particles.length);
    if (diff < 10 && this.particles.length > 0) return; // avoid frequent churn
    // Reinitialize
    this.particles = Array.from({ length: desired }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
    }));
  }

  private initNetwork() {
    // Resize canvas to section and reinit particles, restart RAF if needed
    this.handleResize();
    this.recomputeParticles(this.isMobile());
    if (!this.initialized) {
      this.initialized = true;
      this.zone.runOutsideAngular(() => this.animate());
    }
  }

  private animate = () => {
    if (this.destroy) return;
    const ctx = this.ctx;
    const canvas = this.networkCanvas?.nativeElement;
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Move
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x <= 0 || p.x >= canvas.width) p.vx *= -1;
      if (p.y <= 0 || p.y >= canvas.height) p.vy *= -1;
    }
    // Draw lines
    const maxDist = 120;
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i];
        const b = this.particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < maxDist * maxDist) {
          const alpha = 1 - Math.sqrt(d2) / maxDist;
          ctx.strokeStyle = `rgba(99,102,241,${alpha * 0.6})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    // Draw points
    for (const p of this.particles) {
      ctx.fillStyle = 'rgba(14,165,233,0.8)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    this.rafId = requestAnimationFrame(this.animate);
  };

  private handleResize = () => {
    const canvas = this.networkCanvas?.nativeElement;
    if (!canvas) return;
    const target = this.sectionEl ?? this.host.nativeElement;
    const rect = target.getBoundingClientRect();
    const dpr = this.dpr = this.getSafeDpr();
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private handleClick = () => {
    // Slight velocity randomization on click
    for (const p of this.particles) {
      p.vx += (Math.random() - 0.5) * 0.5;
      p.vy += (Math.random() - 0.5) * 0.5;
    }
  };
}
