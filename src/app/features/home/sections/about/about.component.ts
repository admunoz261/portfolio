import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { HttpClientModule } from '@angular/common/http';
import { TranslationService } from '../../../../shared/i18n/translation.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, TranslatePipe, HttpClientModule],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss'
})
export class AboutComponent {
  constructor(public i18n: TranslationService) {}
  stats = [
    { labelKey: 'about.stats.experience', value: 4, suffix: '+' },
    { labelKey: 'about.stats.projects', value: 12, suffix: '+' },
    { labelKey: 'about.stats.apis', value: 18, suffix: '+' },
    { labelKey: 'about.stats.collabs', value: 8, suffix: '+' }
  ];

  principles = [
    'about.principles.clarity',
    'about.principles.architecture',
    'about.principles.observability',
    'about.principles.a11y',
    'about.principles.delivery'
  ];

  trackStat = (_: number, st: { labelKey: string }) => st.labelKey;
  trackPrinciple = (_: number, p: string) => p;

  onNav(event: Event, id: string) {
    event.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
