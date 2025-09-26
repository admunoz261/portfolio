import { Pipe, PipeTransform } from '@angular/core';
import { TranslationService } from './translation.service';

@Pipe({
  name: 't',
  standalone: true,
  pure: false // depend on internal signal state
})
export class TranslatePipe implements PipeTransform {
  constructor(private i18n: TranslationService) {}
  transform(key: string, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
}
