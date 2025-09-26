import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../i18n/translate.pipe';
import { HttpClientModule } from '@angular/common/http';

interface SocialLink { id:string; label:string; icon:string; href:string; aria:string; }
interface NavLink { id:string; label:string; href:string; }

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, TranslatePipe, HttpClientModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  currentYear = new Date().getFullYear();

  // Datos personales (centralizados para reutilización futura si se requiere)
  readonly fullName = 'Alejandro Muñoz';
  readonly role = 'Full Stack Developer';
  readonly location = 'Colombia';
  readonly email = 'admunoz261@gmail.com';
  readonly phoneDisplay = '+57 321 564 6361';
  readonly phoneRaw = '+573215646361';
  readonly cvPath = '/cv/Cv.pdf';

  social: SocialLink[] = [
    { id:'linkedin', label:'LinkedIn', icon:'assets/icons/linkedin.svg', href:'https://www.linkedin.com/in/alejandro-muñoz-arboleda', aria:'Perfil de LinkedIn de Alejandro Muñoz' },
    { id:'github',   label:'GitHub',   icon:'assets/icons/github_dark.svg', href:'https://github.com/admunoz261', aria:'Repositorio de GitHub de Alejandro Muñoz' },
    { id:'email',    label:'Email',    icon:'assets/icons/gmail.svg', href:'mailto:admunoz261@gmail.com', aria:'Enviar correo a Alejandro Muñoz' }
  ];

  nav: NavLink[] = [
    { id:'about', label:'header.about', href:'#about' },
    { id:'projects', label:'header.projects', href:'#projects' },
    { id:'contact', label:'header.contact', href:'#contact' }
  ];

  // Mensaje efímero para copias / feedback
  feedback = signal<string>('');
  private feedbackTimeout: any;

  copy(text: string, label: string) {
    if (!navigator?.clipboard) { return; }
    navigator.clipboard.writeText(text).then(() => {
      this.setFeedback(label === 'Email' ? 'footer.emailCopied' : 'footer.phoneCopied');
    }).catch(() => this.setFeedback('footer.copyFail'));
  }

  private setFeedback(msg:string) {
  this.feedback.set(msg);
    clearTimeout(this.feedbackTimeout);
    this.feedbackTimeout = setTimeout(()=> this.feedback.set(''), 2600);
  }
}
