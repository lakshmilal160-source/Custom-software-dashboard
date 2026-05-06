import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';



@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './clients.html',
  styleUrls: ['./clients.css']
})
export class Clients implements OnInit {

  environment = environment;
  clients: any[] = [];
  currentPage = 1;
  lastPage = 1;
  loading = false;
  from = 0;
  to = 0;
  totalItems = 0;
  perPage =0;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.fetchClients();
  }

  fetchClients(page: number = 1) {
    this.loading = true;
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const params = new HttpParams().set('page', page.toString());

    this.http.get<any>(`${environment.apiUrl}/clients`, { headers, params }).subscribe({
      next: (res) => {
        this.clients = res.data;

        console.log(this.clients);

        this.currentPage = res.current_page;
        this.lastPage = res.last_page;
        this.loading = false;
        this.from = res.from;
        this.to = res.to;
        this.totalItems = res.total;
        this.perPage = res.per_page;
      },
      error: (err) => {
        console.error('Failed to load clients:', err);
        this.loading = false;
      }
    });
  }

  deleteClients(clientsId: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This client and its image will be permanently deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        const token = localStorage.getItem('auth_token');
        const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

        this.http.delete<any>(`${environment.apiUrl}/clients/${clientsId}`, { headers }).subscribe({
          next: (res) => {
            this.clients = this.clients.filter(clients => clients.id !== clientsId);

            Swal.fire({
              title: 'Deleted!',
              text: 'The client was successfully deleted.',
              icon: 'success',
              timer: 1500,
              showConfirmButton: false
            });
          },
          error: (err) => {
            Swal.fire('Error', 'Failed to delete the client.', 'error');
          }
        });
      }
    });
  }


  toggleStatus(clients: any) {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.put<any>(`${environment.apiUrl}/clients/${clients.id}/toggle-status`, {}, { headers }).subscribe({
      next: (res) => {
        clients.status = res.status;
        Swal.fire({
          title: 'Updated!',
          text: `client is now ${res.status ? 'Active' : 'Inactive'}.`,
          icon: 'success',
          timer: 1200,
          showConfirmButton: false
        });
      },
      error: () => {
        Swal.fire('Error!', 'Failed to update status.', 'error');
      }
    });
  }




  goToPage(page: number) {
    if (page >= 1 && page <= this.lastPage) {
      this.fetchClients(page);
    }
  }
}
