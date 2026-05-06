import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';

import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.css'
})

export class Portfolio implements OnInit {


  environment = environment;
  portfolios: any[] = [];
  currentPage = 1;
  lastPage = 1;
  loading = false;
  from = 0;
  to = 0;
  totalItems = 0;
  perPage = 0; 

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchPorfolios();
  }

  fetchPorfolios(page: number = 1) {
    this.loading = true;

    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const params = {
      page: page.toString(),
      per_page: '10'
    };

    this.http.get<any>(`${environment.apiUrl}/portfolios`, { headers, params }).subscribe({
      next: (res) => {
        this.portfolios = res.data.sort((a: any, b: any) => Number(a.status) - Number(b.status));
        this.currentPage = res.current_page;
        this.lastPage = res.last_page;
        this.loading = false;
        this.from = res.from;
        this.to = res.to;
        this.totalItems = res.total;
                this.perPage = res.per_page;

      },
      error: () => {
        Swal.fire('Error!', 'Failed to load portfolios.', 'error');
        this.loading = false;
      }
    });
  }


  deletePortfolio(id: number) {
  Swal.fire({
    title: 'Are you sure?',
    text: 'This portfolio and image will be deleted.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Yes, delete it!'
  }).then((result) => {
    if (result.isConfirmed) {
      const token = localStorage.getItem('auth_token');
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

      this.http.delete<any>(`${environment.apiUrl}/portfolios/${id}`, { headers }).subscribe({
        next: () => {
          this.portfolios = this.portfolios.filter(p => p.id !== id);
          Swal.fire({
            title: 'Deleted!',
            text: 'Portfolio deleted successfully.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        },
        error: () => {
          Swal.fire('Error', 'Failed to delete the portfolio.', 'error');
        }
      });
    }
  });
}


  goToPage(page: number) {
    if (page >= 1 && page <= this.lastPage) {
      this.fetchPorfolios(page);
    }
  }





}
