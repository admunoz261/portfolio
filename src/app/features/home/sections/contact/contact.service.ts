import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  motive: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private apiUrl = 'https://bug.pythonanywhere.com/api/email/send/';

  constructor(private http: HttpClient) {}

  sendContact(payload: ContactPayload): Observable<any> {
    return this.http.post(this.apiUrl, payload);
  }
}
