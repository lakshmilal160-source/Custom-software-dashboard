import { Component, OnInit, OnDestroy } from '@angular/core';
import { NgxEditorModule } from 'ngx-editor';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Editor, Toolbar } from 'ngx-editor';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router'; 
import Swal from 'sweetalert2';


@Component({
  selector: 'app-addclient',
  standalone: true,
  imports: [CommonModule, NgxEditorModule, FormsModule],
  templateUrl: './addclient.html',
  styleUrl: './addclient.css'
})
export class AddClient implements OnInit, OnDestroy {
  editor!: Editor;
  htmlContent = '';
  name = '';
  imagePreview: string | null = null;
  selectedFile: File | null = null;

  loading = false;
  showSuccess = false;


  constructor(private http: HttpClient, private router: Router) {}

  toolbar: Toolbar = [
    ['bold', 'italic', 'underline', 'strike'],
    ['code', 'blockquote'],
    ['ordered_list', 'bullet_list'],
    ['link'],
    ['text_color'],
    ['align_left', 'align_center', 'align_right', 'align_justify'],
  ];

  ngOnInit(): void {
    this.editor = new Editor({
      history: true,
      keyboardShortcuts: true,
      inputRules: true,
    });
  }

  ngOnDestroy(): void {
    this.editor.destroy();
  }

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.imagePreview = null;
    this.selectedFile = null;
    const fileInput = document.getElementById('imageUpload') as HTMLInputElement;
    if (fileInput) {

      fileInput.value = '';
    }
  }

submitClient(): void {

  if (!this.name.trim() || !this.selectedFile) {
    let missingFields = [];

    if (!this.name.trim()) missingFields.push('Name');
    if (!this.selectedFile) missingFields.push('Image');

    Swal.fire({
      icon: 'warning',
      title: 'Missing Fields!',
      html: `Please fill out the following field(s): <b> <br> ${missingFields.join(', ')}</b>`,
      confirmButtonText: 'OK',
    });

    return;
  }

  const token = localStorage.getItem('auth_token');
  if (!token) {
    Swal.fire('Error!', 'User not authenticated!', 'error');
    return;
  }

  const formData = new FormData();
  formData.append('name', this.name);
  formData.append('logo', this.selectedFile);

  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  this.loading = true;

  this.http.post<any>(`${environment.apiUrl}/clients`, formData, { headers })
    .subscribe({
      next: (res) => {
        this.loading = false;
        this.showSuccess = true;

        // Reset form
        this.name = '';
        this.htmlContent = '';
        this.removeImage();

        setTimeout(() => {
          this.showSuccess = false;
          this.router.navigate(['/clients']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        Swal.fire('Error!', 'Something went wrong while submitting client.', 'error');
        console.error('Error submitting client:', err);
      }
    });
}
}
