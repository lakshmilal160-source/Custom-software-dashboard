import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-editportfolio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './editportfolio.html',
  styleUrls: ['./editportfolio.css']
})
export class Editportfolio implements OnInit {
  environment = environment;
  portfolioId!: number;

  formData = {
    title: '',
    description: '',
    project_link: '',
    image_url: ''
  };

  selectedImage: File | null = null;
  imagePreview: string | null = null;
  loading = false;
  showSuccess = false;

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.portfolioId = Number(this.route.snapshot.paramMap.get('id'));
    this.fetchPortfolio();
  }

  fetchPortfolio() {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any>(`${environment.apiUrl}/portfolios/${this.portfolioId}`, { headers })
    .subscribe({
      next: (res) => {
        this.formData.title = res.title;
        this.formData.description = res.description;
        this.formData.project_link = res.project_link;
        this.formData.image_url = res.image;
        this.imagePreview = this.environment.assetsUrl + res.image;
      },
      error: () => {
        Swal.fire('Error!', 'Failed to load portfolio.', 'error');
      }
    });
  }

  onImageSelected(event: any) {
    this.selectedImage = event.target.files[0];
    if (this.selectedImage) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(this.selectedImage);
    }
  }

  removeImage() {
    this.selectedImage = null;
    this.imagePreview = null;
    this.resetFileInput();
  }

  resetFileInput() {
    const fileInput = document.getElementById('imageUpload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  updatePortfolio() {
    if (!this.formData.title.trim()) {
      Swal.fire('Validation Error', 'Project title is required.', 'warning');
      return;
    }

    this.loading = true;
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const data = new FormData();
    data.append('title', this.formData.title);
    data.append('description', this.formData.description);
    data.append('project_link', this.formData.project_link);
    if (this.selectedImage) {
      data.append('image', this.selectedImage);
    }

    this.http.post<any>(`${environment.apiUrl}/portfolios/${this.portfolioId}?_method=PUT`, data, { headers })
    .subscribe({
      next: () => {
        this.loading = false;
        this.showSuccess = true;
        this.resetFileInput();

        setTimeout(() => {
          this.showSuccess = false;
          this.router.navigate(['/portfolio']);
        }, 1500);
      },
      error: () => {
        this.loading = false;
        Swal.fire('Error!', 'Failed to update portfolio.', 'error');
      }
    });
  }
}
