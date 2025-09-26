import { Injectable, signal, effect, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export type SupportedLang = 'es' | 'en';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  readonly currentLang = signal<SupportedLang>(this.getInitialLang());
  private readonly dict = signal<Record<string, any>>({});
  private readonly loading = signal(false);
  // incrementing version to help pure pipes if we ever switch to pure implementation
  private readonly version = signal(0);

  constructor(private http: HttpClient) {
    effect(() => {
      const lang = this.currentLang();
      this.loadDictionary(lang);
    });
  }

  private getInitialLang(): SupportedLang {
    const stored = (localStorage.getItem('lang') as SupportedLang | null);
    if (stored === 'es' || stored === 'en') return stored;
    const nav = (navigator.language || 'es').toLowerCase();
    return nav.startsWith('en') ? 'en' : 'es';
  }

  setLang(lang: SupportedLang) { if (lang !== this.currentLang()) this.currentLang.set(lang); }
  toggleLang() { this.setLang(this.currentLang() === 'es' ? 'en' : 'es'); }

  private loadDictionary(lang: SupportedLang) {
    this.loading.set(true);
    this.http.get<Record<string, any>>(`assets/i18n/${lang}.json`).subscribe({
      next: d => {
        this.dict.set(d);
        localStorage.setItem('lang', lang);
        this.version.update(v => v + 1);
      },
      error: () => {
        // keep previous dictionary, but still bump version so UI can reflect fallback
        this.version.update(v => v + 1);
      },
      complete: () => this.loading.set(false)
    });
  }

  t(key: string, params?: Record<string, string | number>): string {
    const parts = key.split('.');
    let cur: any = this.dict();
    for (const p of parts) {
      if (cur && typeof cur === 'object' && p in cur) cur = cur[p]; else { cur = undefined; break; }
    }
    let value: string = typeof cur === 'string' ? cur : key; // fallback: return key
    if (params) {
      for (const k of Object.keys(params)) {
        value = value.replace(new RegExp(':'+k+'(?![a-zA-Z0-9_])','g'), String(params[k]));
        value = value.replace(new RegExp('{{\\s*'+k+'\\s*}}','g'), String(params[k]));
      }
    }
    return value;
  }

  // For component TS wanting reactive string
  signalOf(key: string, params?: Record<string,string|number>) {
    return computed(() => this.t(key, params));
  }
}
