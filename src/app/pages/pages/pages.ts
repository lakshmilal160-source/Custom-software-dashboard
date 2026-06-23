import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-pages',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './pages.html',
  styleUrls: ['./pages.css']
})
export class Pages implements OnInit {
  environment = environment;
  pages: any[] = [];
  loading = false;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.fetchPages();
  }

  fetchPages() {
    this.loading = true;
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any[]>(`${environment.apiUrl}/pages`, { headers }).subscribe({
      next: (res) => {
        this.pages = res;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load pages:', err);
        this.loading = false;
      }
    });
  }

  deletePage(id: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This page and its SEO configuration will be permanently deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        const token = localStorage.getItem('auth_token');
        const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

        this.http.delete<any>(`${environment.apiUrl}/pages/${id}`, { headers }).subscribe({
          next: () => {
            this.pages = this.pages.filter(p => p.id !== id);
            Swal.fire({
              title: 'Deleted!',
              text: 'Page deleted successfully.',
              icon: 'success',
              timer: 1500,
              showConfirmButton: false
            });
          },
          error: () => {
            Swal.fire('Error', 'Failed to delete the page.', 'error');
          }
        });
      }
    });
  }
}
