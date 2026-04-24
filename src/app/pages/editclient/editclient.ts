import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Editor, Toolbar, NgxEditorModule } from 'ngx-editor';
import { Router } from '@angular/router'; 

@Component({
  selector: 'app-editclient',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxEditorModule],
  templateUrl: './editclient.html',
  styleUrls: ['./editclient.css']
})
export class Editclient implements OnInit, OnDestroy {

  environment = environment;

  clientId!: number;
  name = '';
  htmlContent = '';
  imagePreview: string | null = null;
  selectedImage: File | null = null;
  

  loading = false;
  showSuccess = false;

  editor!: Editor;
  toolbar: Toolbar = [
    ['bold', 'italic', 'underline', 'strike'],
    ['code', 'blockquote'],
    ['ordered_list', 'bullet_list'],
    ['link'],
    ['text_color'],
    ['align_left', 'align_center', 'align_right', 'align_justify'],
  ];

  constructor(private route: ActivatedRoute, private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.editor = new Editor();
    this.clientId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadClient();
  }

  ngOnDestroy(): void {
    this.editor?.destroy();
  }

  loadClient(): void {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any>(`${environment.apiUrl}/clients/${this.clientId}`, { headers })
    .subscribe({
      next: (res) => {
        this.name = res.data?.name || '';
        this.imagePreview = res.data?.logo ? environment.assetsUrl + res.data?.logo : null;
      },
      error: (err) => {
        console.error('Error fetching client:', err);
      }
    });
  }

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.selectedImage = null;
    this.imagePreview = null;
  }

  updateClient(): void {
    this.loading = true;
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const formData = new FormData();
    formData.append('_method', 'PUT');
    formData.append('name', this.name);

    if (this.selectedImage) {
      formData.append('logo', this.selectedImage);
    }

    this.http.post<any>(`${environment.apiUrl}/clients/${this.clientId}`, formData, { headers })
    .subscribe({
      next: (res) => {
        this.loading = false;
        this.showSuccess = true;


        if (res.logo) {
          this.imagePreview = environment.assetsUrl + res.logo;
        }


        setTimeout(() => {
          this.showSuccess = false;
          this.router.navigate(['/clients']); 
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        console.error('Error updating client:', err);
      }
    });
  }
}
