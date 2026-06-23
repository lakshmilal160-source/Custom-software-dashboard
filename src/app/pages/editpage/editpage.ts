import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-editpage',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editpage.html',
  styleUrls: ['./editpage.css']
})
export class Editpage implements OnInit {
  environment = environment;
  pageId!: number;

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

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.pageId = Number(this.route.snapshot.paramMap.get('id'));
    this.fetchPage();
  }

  fetchPage() {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any>(`${environment.apiUrl}/pages/${this.pageId}`, { headers })
    .subscribe({
      next: (res) => {
        this.formData.name = res.name;
        this.formData.slug = res.slug;
        this.formData.meta_title = res.meta_title || '';
        this.formData.meta_description = res.meta_description || '';
        this.formData.canonical_url = res.canonical_url || '';
        this.formData.og_title = res.og_title || '';
        this.formData.og_description = res.og_description || '';
      },
      error: () => {
        Swal.fire('Error!', 'Failed to load page details.', 'error');
      }
    });
  }

  updatePage() {
    if (!this.formData.name.trim()) {
      Swal.fire('Validation Error', 'Name is required.', 'warning');
      return;
    }

    this.loading = true;
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.put<any>(`${environment.apiUrl}/pages/${this.pageId}`, this.formData, { headers })
    .subscribe({
      next: () => {
        this.showSuccess = true;
        setTimeout(() => {
          this.showSuccess = false;
          this.router.navigate(['/pages']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        const errMsg = err.error?.message || 'Failed to update page.';
        Swal.fire('Error!', errMsg, 'error');
      }
    });
  }
}
