import { Component, computed, signal, AfterViewInit, OnDestroy, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { HttpClientModule } from '@angular/common/http';
import { NgZone } from '@angular/core';

interface SkillItem {
  name: string;
  category: 'Frontend' | 'Backend' | 'DevOps / Infra' | 'Base de datos' | 'Testing' | 'Herramientas' | 'Diseño';
  level: 'Avanzado' | 'Intermedio' | 'Base';
  years?: number;
  icon?: string;
  highlight?: boolean;
  notes?: string;
}

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [CommonModule, TranslatePipe, HttpClientModule],
  templateUrl: './skills.component.html',
  styleUrl: './skills.component.scss'
})
export class SkillsComponent implements AfterViewInit, OnDestroy {
  // Detecta si la pantalla es móvil (ancho < 640px)
  isMobileScreen = window.matchMedia('(max-width: 640px)').matches;
  private readonly all = signal<SkillItem[]>([
    { name: 'TypeScript', category: 'Frontend', level: 'Avanzado', years: 4, icon: 'assets/icons/typescript.svg', highlight: true, notes: 'skills.items.typescript.desc' },
    { name: 'Angular', category: 'Frontend', level: 'Avanzado', years: 4, icon: 'assets/icons/angular.svg', highlight: true, notes: 'skills.items.angular.desc' },
    { name: 'RxJS', category: 'Frontend', level: 'Avanzado', years: 3, icon: 'assets/icons/rxjs.svg', notes: 'skills.items.rxjs.desc' },
    { name: 'SCSS', category: 'Frontend', level: 'Avanzado', years: 4, icon: 'assets/icons/scss.svg', notes: 'skills.items.scss.desc' },
    { name: 'TailwindCSS', category: 'Frontend', level: 'Intermedio', years: 2, icon: 'assets/icons/tailwindcss.svg', notes: 'skills.items.tailwindcss.desc' },
    { name: 'React', category: 'Frontend', level: 'Intermedio', years: 2, icon: 'assets/icons/react_dark.svg', notes: 'skills.items.react.desc' },
    { name: 'JavaScript', category: 'Frontend', level: 'Avanzado', years: 5, icon: 'assets/icons/javascript.svg', notes: 'skills.items.javascript.desc' },

    { name: 'Node.js', category: 'Backend', level: 'Base', years: 1, icon: 'assets/icons/nodejs.svg', highlight: true, notes: 'skills.items.nodejs.desc' },
    { name: 'NestJS', category: 'Backend', level: 'Intermedio', years: 2, notes: 'skills.items.nestjs.desc' },
    { name: 'Express', category: 'Backend', level: 'Intermedio', years: 1, notes: 'skills.items.express.desc' },
    { name: 'REST APIs', category: 'Backend', level: 'Avanzado', years: 4, icon: 'assets/icons/rest-api.svg', notes: 'skills.items.restapis.desc' },
    // { name: 'GraphQL', category: 'Backend', level: 'Base', years: 1 },
    { name: 'Django', category: 'Backend', level: 'Avanzado', years: 4, icon: 'assets/icons/django.svg', highlight: true, notes: 'skills.items.django.desc' },
    { name: 'Django REST Framework', category: 'Backend', level: 'Avanzado', years: 4, icon: 'assets/icons/Django_REST.svg', highlight: true, notes: 'skills.items.djangorestframework.desc' },

    { name: 'Docker', category: 'DevOps / Infra', level: 'Intermedio', years: 1, icon: 'assets/icons/docker.svg', highlight: true, notes: 'skills.items.docker.desc' },
    { name: 'CI/CD', category: 'DevOps / Infra', level: 'Intermedio', years: 2, icon: 'assets/icons/ci-cd.svg', notes: 'skills.items.cicd.desc' },
    { name: 'Linux', category: 'DevOps / Infra', level: 'Intermedio', years: 4, icon: 'assets/icons/linux.svg', notes: 'skills.items.linux.desc' },

    { name: 'PostgreSQL', category: 'Base de datos', level: 'Intermedio', years: 3, icon: 'assets/icons/postgresql.svg', notes: 'skills.items.postgresql.desc' },
    { name: 'MySQL', category: 'Base de datos', level: 'Intermedio', years: 3, icon: 'assets/icons/mysql.svg', notes: 'skills.items.mysql.desc' },
    { name: 'Firebase', category: 'Base de datos', level: 'Intermedio', years: 2, icon: 'assets/icons/firebase.svg', notes: 'skills.items.firebase.desc' },

    // { name: 'Jest', category: 'Testing', level: 'Base', years: 1 },
    // { name: 'Cypress', category: 'Testing', level: 'Base', years: 1 },
    { name: 'Postman', category: 'Testing', level: 'Intermedio', years: 3, icon: 'assets/icons/postman.svg', notes: 'skills.items.postman.desc' },

    { name: 'Git', category: 'Herramientas', level: 'Avanzado', years: 5, icon: 'assets/icons/git.svg', highlight: true, notes: 'skills.items.git.desc' },
    { name: 'GitLab', category: 'Herramientas', level: 'Intermedio', years: 3, icon: 'assets/icons/gitlab.svg', notes: 'skills.items.gitlab.desc' },
    { name: 'GitHub', category: 'Herramientas', level: 'Intermedio', years: 5, icon: 'assets/icons/github_dark.svg', notes: 'skills.items.github.desc' },
    { name: 'Figma', category: 'Diseño', level: 'Intermedio', years: 2, icon: 'assets/icons/figma.svg', notes: 'skills.items.figma.desc' }
  ]);

  // Orden estable: highlight > nivel > nombre
  ordered = computed(() => {
    const weightLevel = (lvl: SkillItem['level']) => ({ 'Avanzado': 0, 'Intermedio': 1, 'Base': 2 })[lvl];
    return [...this.all()].sort((a, b) => {
      const h = Number(!!a.highlight) - Number(!!b.highlight);
      if (h !== 0) return -h; // highlight primero
      const wl = weightLevel(a.level) - weightLevel(b.level);
      if (wl !== 0) return wl;
      return a.name.localeCompare(b.name);
    });
  });

  // Interacción icon board
  activeSkill = signal<SkillItem | null>(null);
  hoverSkill = signal<SkillItem | null>(null);
  displayedSkill = computed(() => this.activeSkill() || this.hoverSkill());

  summary = computed(() => {
    const list = this.all();
    const total = list.length;
    const byLevel = list.reduce<Record<string, number>>((acc, s) => {
      acc[s.level] = (acc[s.level] ?? 0) + 1; return acc;
    }, {});
    const years = list.reduce((acc, s) => acc + (s.years || 0), 0);
    return { total, byLevel, years };
  });

  levelPercent(level: SkillItem['level']) {
    switch (level) {
      case 'Avanzado': return 95;
      case 'Intermedio': return 65;
      default: return 40;
    }
  }

  trackSkill = (_: number, s: SkillItem) => s.name;
  clearActive() { this.activeSkill.set(null); }
  selectSkill(skill: SkillItem) { this.activeSkill.set(skill); }
  enterSkill(skill: SkillItem) { if (!this.activeSkill()) this.hoverSkill.set(skill); }
  leaveSkill(skill: SkillItem) { if (this.hoverSkill() === skill) this.hoverSkill.set(null); }

  levelBadge(level: SkillItem['level']) {
    switch (level) {
      case 'Avanzado': return 'A';
      case 'Intermedio': return 'M';
      default: return 'B';
    }
  }

  yearsPercent(years?: number) {
    if (!years || years <= 0) return 0;
    const pct = (years / 5) * 100; // normalizamos a 5 años como referencia rápida
    return Math.min(pct, 100);
  }

  levelCount(level: SkillItem['level']) {
    return this.summary().byLevel[level] || 0;
  }

  totalCount() { return this.summary().total; }

  levelPercentOfTotal(level: SkillItem['level']) {
    const total = this.totalCount();
    if (!total) return 0;
    return Math.round((this.levelCount(level) / total) * 100);
  }

  // --- UX Enhancement State ---
  // Eliminado IntersectionObserver (animación de entrada retirada)
  private rotateTimer: any;
  private idleRestore: any;
  private userIdle = true; // si el usuario no ha interactuado recientemente
  private destroyed = false;
  private sectionVisible = true; // visibilidad en viewport
  private io?: IntersectionObserver;
  private preloaded = false;

  // Lista de icon paths para precarga (para evitar que desaparezcan / re-render tarde en auto-rotate fuera de foco)
  private iconPaths(): string[] {
    return this.all().map(s => s.icon).filter((v): v is string => !!v);
  }

  // Distribuye un “auto-hover” cíclico mientras el usuario está inactivo
  private startAutoRotate() {
    if (this.rotateTimer) return;
    // Respeta prefers-reduced-motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    this.rotateTimer = setInterval(() => {
      if (!this.sectionVisible) return; // pausa si sección no visible
      if (!this.userIdle || this.activeSkill()) return; // no rotar si usuario activo o hay selección fija
      const list = this.ordered();
      if (!list.length) return;
      const current = this.hoverSkill();
      let idx = current ? list.indexOf(current) + 1 : 0;
      if (idx >= list.length) idx = 0;
      this.hoverSkill.set(list[idx]);
    }, 4500);
  }

  // Forzamos un micro-repintado del primer ícono cuando volvemos a intersecar
  private repaintFirstSkill() {
    try {
      const first = this.el.nativeElement.querySelector('.skills-grid .skill-icon');
      if (first) {
        // toggle de atributo para re-disparar estilo/composición
        first.classList.add('force-paint');
        requestAnimationFrame(() => first.classList.remove('force-paint'));
      }
    } catch {}
  }

  private stopAutoRotate() {
    clearInterval(this.rotateTimer); this.rotateTimer = null;
  }

  private ensurePreload() {
    if (this.preloaded) return;
    const paths = this.iconPaths();
    paths.forEach(src => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
    this.preloaded = true;
  }

  userInteracted() {
    this.userIdle = false;
    clearTimeout(this.idleRestore);
    this.idleRestore = setTimeout(() => (this.userIdle = true), 8000);
  }

  onKey(ev: KeyboardEvent) {
    const list = this.ordered();
    if (!list.length) return;
    const current = this.activeSkill() || this.hoverSkill();
    let idx = current ? list.indexOf(current) : -1;
    switch (ev.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        idx = (idx + 1) % list.length; this.hoverSkill.set(list[idx]); ev.preventDefault(); this.userInteracted(); break;
      case 'ArrowLeft':
      case 'ArrowUp':
        idx = (idx - 1 + list.length) % list.length; this.hoverSkill.set(list[idx]); ev.preventDefault(); this.userInteracted(); break;
      case 'Enter':
      case ' ': // space
        if (this.hoverSkill()) { this.selectSkill(this.hoverSkill()!); ev.preventDefault(); }
        this.userInteracted();
        break;
      case 'Escape':
        this.clearActive(); this.hoverSkill.set(null); ev.preventDefault(); this.userInteracted();
        break;
    }
  }

  ngAfterViewInit(): void {
    this.ensurePreload();
    // Observar visibilidad para pausar rotación y evitar estados incongruentes cuando el usuario está en otra sección
    const host = this.el.nativeElement.closest('section') || this.el.nativeElement;
    if ('IntersectionObserver' in window) {
      this.io = new IntersectionObserver(entries => {
        const e = entries[0];
        this.sectionVisible = e.isIntersecting && e.intersectionRatio > 0.15; // umbral leve
        if (this.sectionVisible) {
          this.startAutoRotate();
          this.repaintFirstSkill();
        } else {
          this.stopAutoRotate();
          // Evitamos que se "pierda" el icono: liberamos hover temporal automático para que no quede semivacío
          if (!this.activeSkill()) this.hoverSkill.set(null);
        }
      }, { threshold: [0, 0.15, 0.4, 1] });
      this.io.observe(host);
    }
    this.startAutoRotate();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopAutoRotate();
    clearTimeout(this.idleRestore);
    this.io?.disconnect();
  }

  constructor(private zone: NgZone, private el: ElementRef<HTMLElement>) {}
}
