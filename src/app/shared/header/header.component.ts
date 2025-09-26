import { Component, Input, HostBinding, HostListener, ElementRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { TranslationService } from '../i18n/translation.service';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, HttpClientModule, TranslatePipe],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  @Input() name = 'Alejandro Muñoz';
  @HostBinding('class.scrolled') scrolled = false;
  menuOpen = signal(false);

  constructor(private el: ElementRef<HTMLElement>, public i18n: TranslationService) {}

  toggleLang() { this.i18n.toggleLang(); }

  toggleMenu() { this.menuOpen.update(v => !v); }
  closeMenu() { this.menuOpen.set(false); }
  onNav(event: Event, id: string) {
    event.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.closeMenu();
  }

  @HostListener('window:scroll')
  onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    this.scrolled = y > 0;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(ev: MouseEvent) {
  if (!this.menuOpen()) return;
    const target = ev.target as Node;
    if (!this.el.nativeElement.contains(target)) {
      this.closeMenu();
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKey(ev: KeyboardEvent) {
    if (ev.key === 'Escape' && this.menuOpen()) this.closeMenu();
  }

  ngOnInit() {
    this.onScroll();
  }
}
