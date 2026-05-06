import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { environment } from '../../environments/environment';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [],
  templateUrl: './contact.html',
  styleUrls: ['./contact.css']
})


export class Contact implements OnInit {
  environment = environment;
  contacts: any[] = [];
  currentPage = 1;
  lastPage = 1;
  loading = false;
  from = 0;
  to = 0;
  totalItems = 0;
  perPage = 0;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.fetchContacts();
  }

  fetchContacts(page: number = 1) {
    this.loading = true;

    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const params = {
      page: page.toString(),
      per_page: '10'
    };

    this.http.get<any>(`${environment.apiUrl}/contacts`, { headers, params }).subscribe({
      next: (res) => {
        this.contacts = res.data.sort((a: any, b: any) => Number(a.status) - Number(b.status));
        this.currentPage = res.current_page;
        this.lastPage = res.last_page;
        this.loading = false;
        this.from = res.from;
        this.to = res.to;
        this.totalItems = res.total;
        this.perPage = res.per_page;
      },
      error: () => {
        Swal.fire('Error!', 'Failed to load contact messages.', 'error');
        this.loading = false;
      }
    });
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.lastPage) {
      this.fetchContacts(page);
    }
  }

  markAsRead(contact: any) {
    if (contact.status) return;

    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.put(`${environment.apiUrl}/contacts/${contact.id}`, { status: true }, { headers }).subscribe({
      next: () => {
        contact.status = true;
        Swal.fire({
          icon: 'success',
          title: 'Marked as Read!',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1500
        });

        this.contacts = [...this.contacts].sort((a: any, b: any) => Number(a.status) - Number(b.status));
      },
      error: () => {
        Swal.fire('Error!', 'Could not update status.', 'error');
      }
    });
  }
}

