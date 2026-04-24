import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Editor, Toolbar, NgxEditorModule } from 'ngx-editor';
import { Router } from '@angular/router';

@Component({
  selector: 'app-editservice',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxEditorModule],
  templateUrl: './editservice.html',
  styleUrls: ['./editservice.css']
})
export class Editservice implements OnInit, OnDestroy {

  environment = environment;

  serviceId!: number;
  heading = '';
  htmlContent = '';
  imagePreview: string | null = null;
  selectedImage: File | null = null;
  iconPreview: string | null = null;
  selectedIcon: File | null = null;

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

  constructor(private route: ActivatedRoute, private http: HttpClient, private router: Router) { }

  ngOnInit(): void {
    this.editor = new Editor();
    this.serviceId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadService();
  }

  ngOnDestroy(): void {
    this.editor?.destroy();
  }

  loadService(): void {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any>(`${environment.apiUrl}/services/${this.serviceId}`, { headers })
      .subscribe({
        next: (res) => {
          this.heading = res.title || '';
          this.htmlContent = res.content || '';
          this.imagePreview = res.image_url ? environment.assetsUrl + res.image_url : null;
          this.iconPreview = res.icon_url ? environment.assetsUrl + res.icon_url : null;
        },
        error: (err) => {
          console.error('Error fetching service:', err);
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

  onIconChange(event: any): void {
  const file = event.target.files[0];
  if (file) {
    this.selectedIcon = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.iconPreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }
}
removeIcon(): void {
  this.selectedIcon = null;
  this.iconPreview = null;

  const input = document.getElementById('iconUpload') as HTMLInputElement;
  if (input) input.value = '';
}


  updateService(): void {
    this.loading = true;
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const formData = new FormData();
    formData.append('_method', 'PUT');
    formData.append('title', this.heading);
    formData.append('content', this.htmlContent);
    if (this.selectedIcon) {
  formData.append('icon', this.selectedIcon);
}

    if (this.selectedImage) {
      formData.append('image', this.selectedImage);
    }

    this.http.post<any>(`${environment.apiUrl}/services/${this.serviceId}`, formData, { headers })
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.showSuccess = true;


          if (res.image_url) {
            this.imagePreview = environment.assetsUrl + res.image_url;
          }


          setTimeout(() => {
            this.showSuccess = false;
            this.router.navigate(['/services']);
          }, 1500);
        },
        error: (err) => {
          this.loading = false;
          console.error('Error updating service:', err);
        }
      });
  }
}
