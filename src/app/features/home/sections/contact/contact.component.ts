import { Component, signal } from '@angular/core';
import { ContactService, ContactPayload } from './contact.service';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
interface ContactModel {
  name: string;
  email: string;
  subject: string;
  motive: string;
  message: string;
  website: string; // honeypot
}

interface ChannelItem {
  id: string; label: string; icon?: string; type: 'copy' | 'open'; value: string; href?: string; description: string;
}

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe, HttpClientModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})
export class ContactComponent {
  constructor(private contactService: ContactService) {}
  // --- Form model & state ---
  model = signal<ContactModel>({ name: '', email: '', subject: '', motive: 'Proyecto', message: '', website: '' });
  state = signal<'idle'|'validating'|'sending'|'success'|'error'>('idle');
  errors = signal<Record<string,string>>({});
  touched = signal<Record<string,boolean>>({});
  toast = signal<{ msg:string; type:'success'|'info'|'error'; ts:number; timeout?:any }|null>(null);
  startedAt = performance.now();
  private minSubmitDelay = 1200; // ms artificial para UX + anti bot simple
  private sendingTimeout?: any;

  motives = ['Proyecto','Colaboración','Consultoría','Otro']; // keys for translation map

  channels: ChannelItem[] = [
    { id:'email', label:'contactSection.methods.channels.email.label', icon:'assets/icons/gmail.svg', type:'copy', value:'admunoz261@gmail.com', description:'contactSection.methods.channels.email.desc' },
    { id:'linkedin', label:'contactSection.methods.channels.linkedin.label', icon:'assets/icons/linkedin.svg', type:'open', value:'www.linkedin.com/in/alejandro-muñoz-arboleda', href:'https://www.linkedin.com/in/alejandro-muñoz-arboleda', description:'contactSection.methods.channels.linkedin.desc' },
    { id:'github', label:'contactSection.methods.channels.github.label', icon:'assets/icons/github_dark.svg', type:'open', value:'https://github.com/admunoz261', href:'https://github.com/admunoz261', description:'contactSection.methods.channels.github.desc' }
  ];

  // --- Validation logic ---
  private validateField(name: keyof ContactModel, value: string): string {
    if (name === 'website') return '';
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Requerido';
        if (value.trim().length < 2) return 'Min2';
        return '';
      case 'email':
        if (!value.trim()) return 'Requerido';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value)) return 'EmailNoValido';
        return '';
      case 'subject':
        if (!value.trim()) return 'Requerido';
        return '';
      case 'motive':
        if (!value) return 'SeleccionaMotivo';
        return '';
      case 'message':
        if (!value.trim()) return 'Requerido';
        if (value.trim().length < 1) return 'MinMensaje';
        return '';
      default:
        return '';
    }
  }

  markTouched(field: keyof ContactModel) {
    const t = { ...this.touched() }; t[field] = true; this.touched.set(t);
  }

  fieldError(field: keyof ContactModel) {
  const err = this.errors()[field];
  // Solo mostrar 'Requerido' si el campo está vacío
  if (err === 'Requerido') return err;
  // Para otros errores, solo mostrar si el campo tiene contenido
  if (this.model()[field] && err) return err;
  return '';
  }

  onInput(field: keyof ContactModel, value: string) {
    const m = { ...this.model() }; (m as any)[field] = value; this.model.set(m);
    // Validar siempre al escribir para que desaparezca el error si ya es válido
    const e = this.validateField(field, value);
    const errs = { ...this.errors() };
    if (e) errs[field] = e; else delete errs[field];
    this.errors.set(errs);
  }

  private validateAll(): boolean {
    this.state.set('validating');
    const current = this.model();
    const errs: Record<string,string> = {};
    (Object.keys(current) as (keyof ContactModel)[]).forEach(k => {
      const e = this.validateField(k, (current as any)[k]);
      if (e) errs[k] = e;
    });
    this.errors.set(errs);
    return Object.keys(errs).length === 0;
  }

  canSubmit() { return this.state() !== 'sending' && this.state() !== 'success'; }

  async submit(evt: Event) {
    evt.preventDefault();
    if (this.model().website) return; // honeypot
    if (!this.validateAll()) { this.state.set('idle'); return; }
    this.state.set('sending');
    const payload: ContactPayload = {
      name: this.model().name,
      email: this.model().email,
      subject: this.model().subject,
      motive: this.model().motive,
      message: this.model().message
    };
    this.contactService.sendContact(payload).subscribe({
      next: () => {
        this.state.set('success');
        // Toast mejorado
        this.openToast('¡Formulario enviado correctamente!','success',6500);
        // Mensaje de éxito más duradero y sutil
        setTimeout(() => { this.resetForm(); }, 6000);
      },
      error: () => {
        this.state.set('error');
        this.openToast('Hubo un error al enviar','error',5000);
      }
    });
  }

  retry() {
    this.state.set('idle');
  }

  resetForm() {
    this.model.set({ name: '', email: '', subject: '', motive: 'Proyecto', message: '', website: '' });
    this.errors.set({});
    this.touched.set({});
    this.state.set('idle');
    this.startedAt = performance.now();
  }

  activateChannel(ch: ChannelItem) {
    if (ch.type === 'open' && ch.href) {
      window.open(ch.href, '_blank', 'noopener');
      this.openToast('info','info',2600);
    } else if (ch.type === 'copy') {
      navigator.clipboard?.writeText(ch.value).then(() => {
        this.openToast('EmailCopiado','success',3000);
      }).catch(() => this.openToast('NoCopiar','error',3800));
    }
  }

  openToast(msg:string, type:'success'|'info'|'error', autoHide=4000) {
    const current = this.toast();
    if (current?.timeout) clearTimeout(current.timeout);
    const timeout = autoHide>0 ? setTimeout(()=>{
      // Animación de salida sutil
      const toastDiv = document.querySelector('.toast');
      if (toastDiv) {
        toastDiv.classList.add('fade-out');
        setTimeout(()=>{ this.closeToast(); }, 600); // Espera animación
      } else {
        this.closeToast();
      }
    }, autoHide) : undefined;
    this.toast.set({ msg, type, ts: Date.now(), timeout });
  }

  closeToast() {
    const t = this.toast();
    if (t?.timeout) clearTimeout(t.timeout);
    this.toast.set(null);
  }
}
