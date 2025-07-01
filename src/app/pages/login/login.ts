import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';

import { environment } from '../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  email = '';
  password = '';
  showPassword = false;
  constructor(private http: HttpClient, private router: Router) {}
  
  login() {
    const payload = {
      email: this.email,
      password: this.password
    };

    this.http.post<any>(`${environment.apiUrl}/login`, payload).subscribe({
      next: (res) => {
        localStorage.setItem('auth_token', res.token);
        localStorage.setItem('auth_user', JSON.stringify(res.user));
        setTimeout(() => {
          window.location.href = `${environment.frontendUrl}/home`;
        }, 500);
      },
      error: (err) => {
        console.error('Login failed:', err);
        alert('Invalid credentials or server error.');
      }
    });

  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}


