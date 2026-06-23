import { Component } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../environments/environment';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

@Component({
  selector: 'app-addpage',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './addpage.html',
  styleUrls: ['./addpage.css']
})
export class Addpage {
  constructor(private http: HttpClient, private router: Router) {}

  environment = environment;

  formData = {
    name: '',
    slug: '',
    meta_title: '',
    meta_description: '',
    canonical_url: '',
    og_title: '',
    og_description: ''
  };

  loading = false;
  showSuccess = false;

  submitPage() {
    if (!this.formData.name.trim()) {
      Swal.fire('Validation Error', 'Name is required.', 'warning');
      return;
    }

    this.loading = true;
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.post(`${environment.apiUrl}/pages`, this.formData, { headers }).subscribe({
      next: (res) => {
        this.loading = false;
        this.showSuccess = true;
        this.formData = {
          name: '',
          slug: '',
          meta_title: '',
          meta_description: '',
          canonical_url: '',
          og_title: '',
          og_description: ''
        };

        setTimeout(() => {
          this.showSuccess = false;
          this.router.navigate(['/pages']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        const errMsg = err.error?.message || 'Failed to add page.';
        Swal.fire('Error!', errMsg, 'error');
        console.error(err);
      }
    });
  }
}
