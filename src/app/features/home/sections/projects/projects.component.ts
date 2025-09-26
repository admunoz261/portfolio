import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { HttpClientModule } from '@angular/common/http';

interface Project {
  id: string;
  title: string;
  description: string;
  highlights?: string[]; // bullet points de valor
  stack: string[];
  role?: string; // e.g. Fullstack, Backend
  period?: string; // e.g. 2024 - Presente
  category?: string; // e.g. web, api, mobile
  image?: string; // ruta a imagen / screenshot (opcional)
  imageAlt?: string; // texto alternativo accesible
  placeholder?: string; // base64/gradient placeholder
  demo?: string;
  repo?: string;
  featured?: boolean;
  status?: 'privado' | 'publico' | 'wip';
}

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, TranslatePipe, HttpClientModule],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent {
  // Guarda ids de proyectos cuya imagen falló para mostrar fallback.
  failedImages = signal<Set<string>>(new Set());
  // Proyectos reales solicitados (los demás privados no se listan aún)
  private readonly _projects = signal<Project[]>([
    {
      id: 'proyi-platform',
      title: 'Proyi Platform',
      description: 'projects.items.proyi.desc',
      highlights: [
        'projects.items.proyi.h1',
        'projects.items.proyi.h2',
        'projects.items.proyi.h3',
        'projects.items.proyi.h4',
        'projects.items.proyi.h5'
      ],
      stack: ['Angular', 'Django REST', 'WebSockets', 'Celery', 'Redis', 'PostgreSQL', 'Docker'],
      role: 'Fullstack',
      period: '2021 - 2025',
      category: 'web',
      demo: 'https://proyi.co',
      // repo: 'privado', // se puede mostrar badge en futuro
      featured: true,
      status: 'publico',
      image: 'assets/projects/proyi-banner.svg', // archivo existente en assets/projects
      imageAlt: 'Captura Proyi Platform',
      placeholder: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360" fill="none"><rect width="600" height="360" rx="24" fill="%23122334"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%235b7b95" font-family="system-ui,Segoe UI,Roboto" font-size="22" font-weight="600">Proyi Platform</text></svg>'
    },
    {
      id: 'commands-hub',
      title: 'Commands Hub',
      description: 'projects.items.commands.desc',
      highlights: [
        'projects.items.commands.h1',
        'projects.items.commands.h2',
        'projects.items.commands.h3'
      ],
      stack: ['Python', 'Django', 'Frontend Ligero'],
      role: 'Backend + Producto',
      period: '2025',
      category: 'web',
      demo: 'https://admunoz261.pythonanywhere.com/',
      status: 'publico',
      image: 'assets/projects/commandshub-banner.svg',
      imageAlt: 'Banner Commands Hub',
      placeholder: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360" fill="none"><rect width="600" height="360" rx="24" fill="%23122334"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%235b7b95" font-family="system-ui,Segoe UI,Roboto" font-size="22" font-weight="600">Commands Hub</text></svg>'
    }
  ]);

  selectedCategory = signal<string>('all');

  categories = computed(() => {
    const cats = new Set(this._projects().map(p => p.category).filter(Boolean) as string[]);
    return ['all', ...Array.from(cats)];
  });

  filteredProjects = computed(() => {
    const cat = this.selectedCategory();
    const list = this._projects();
    return cat === 'all' ? list : list.filter(p => p.category === cat);
  });

  isSelected(cat: string) { return this.selectedCategory() === cat; }
  selectCategory(cat: string) { this.selectedCategory.set(cat); }

  onImgError(id: string) {
    this.failedImages.update(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }
}
