import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { environment } from '../../environments/environment';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { Editor, Toolbar, NgxEditorModule } from 'ngx-editor';

@Component({
  selector: 'app-sitedetails',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxEditorModule],
  templateUrl: './sitedetails.html',
  styleUrls: ['./sitedetails.css'],
})
export class Sitedetails implements OnInit, OnDestroy {

  constructor(private http: HttpClient, private router: Router) { }

  environment = environment;
  loading = false;
  showSuccess = false;

  formData: any = {
    instagram: '',
    facebook: '',
    twitter: '',
    youtube: '',
    linkedin: '',

    phone1: '',
    phone2: '',
    country_code_phone_1: '+91',
    country_code_phone_2: '+91',
    phone_nos: '',

    email: '',

    address: '',
    street: '',
    state: '',
    country: '',
    pin_code: ''
  };

  logo: File | null = null;
  favicon: File | null = null;
  logoPreview: string | null = null;
  faviconPreview: string | null = null;

  editor!: Editor;
  toolbar: Toolbar = [
    ['bold', 'italic', 'underline', 'strike'],
    ['code', 'blockquote'],
    ['ordered_list', 'bullet_list'],
    ['link'],
    ['align_left', 'align_center', 'align_right', 'align_justify'],
  ];

  ngOnInit(): void {
    this.editor = new Editor();
    this.loadSiteDetails();
    this.loadCountries();
  }

  ngOnDestroy(): void {
    this.editor.destroy();
  }
  countryCodes: any[] = [];
  loadCountries() {
    this.http.get<any>(`${environment.apiUrl}/countries-code`).subscribe({
      next: (res) => {
        this.countryCodes = res.data || [];

        // optional default selection
        if (!this.formData.country_code_phone_1 && this.countryCodes.length > 0) {
          this.formData.country_code_phone_1 = this.countryCodes[0].code;
        }
      },
      error: (err) => {
        console.error('Failed to load countries', err);
      }
    });
  }
  
  // ✅ Load existing data
  loadSiteDetails() {
    this.http.get<any>(`${environment.apiUrl}/sitedetails`).subscribe({
      next: (res) => {
        if (res) {
          this.formData = {
            instagram: res.instagram || '',
            facebook: res.facebook || '',
            twitter: res.twitter || '',
            youtube: res.youtube || '',
            linkedin: res.linkedin || '',

            phone1: res.phone1 || '',
            phone2: res.phone2 || '',
            country_code_phone_1: res.country_code_phone_1 || '+91',
            country_code_phone_2: res.country_code_phone_2 || '+91',
            phone_nos: res.phone_nos || '',

            email: res.email || '',

            address: res.address || '',
            street: res.street || '',
            state: res.state || '',
            country: res.country || '',
            pin_code: res.pin_code || ''
          };

          this.logoPreview = res.logo
            ? `${environment.assetsUrl}${res.logo}`
            : null;

          this.faviconPreview = res.favicon
            ? `${environment.assetsUrl}${res.favicon}`
            : null;
        }
      },
      error: (err) => {
        console.error('Failed to load site details', err);
      }
    });
  }

  // ✅ Image selection
  onImageSelected(event: any, type: 'logo' | 'favicon') {
    const file = event.target.files[0];

    if (file) {
      if (!file.type.startsWith('image/')) {
        Swal.fire('Invalid File', 'Only image files are allowed.', 'error');
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        Swal.fire('File Too Large', 'Image must be under 2MB.', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (type === 'logo') {
          this.logo = file;
          this.logoPreview = reader.result as string;
        } else {
          this.favicon = file;
          this.faviconPreview = reader.result as string;
        }
      };
      reader.readAsDataURL(file);
    }
  }

  // ✅ Remove image
  removeImage(type: 'logo' | 'favicon') {
    if (type === 'logo') {
      this.logo = null;
      this.logoPreview = null;
      const input = document.getElementById('file-logo') as HTMLInputElement;
      if (input) input.value = '';
    } else {
      this.favicon = null;
      this.faviconPreview = null;
      const input = document.getElementById('file-favicon') as HTMLInputElement;
      if (input) input.value = '';
    }
  }

  // ✅ Submit with validation
  submitSiteDetails() {

    const errors: string[] = [];

    // Required
    if (!this.logo && !this.logoPreview) errors.push('Logo is required');
    if (!this.favicon && !this.faviconPreview) errors.push('Favicon is required');

    if (!this.formData.phone1.trim()) {
      errors.push('Phone 1 is required');
    } else if (!/^[0-9]{7,15}$/.test(this.formData.phone1)) {
      errors.push('Phone 1 must be 7–15 digits');
    }

    if (!this.formData.email.trim()) {
      errors.push('Email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.formData.email)) {
      errors.push('Invalid email format');
    }

    if (!this.formData.address.trim()) {
      errors.push('Address is required');
    }

    if (this.formData.pin_code && !/^[0-9]{6}$/.test(this.formData.pin_code)) {
      errors.push('Pin Code must be 6 digits');
    }

    // URL validation
    const urlFields = ['instagram', 'facebook', 'twitter', 'youtube', 'linkedin'];
    urlFields.forEach(field => {
      if (this.formData[field] && !/^https?:\/\/.+/.test(this.formData[field])) {
        errors.push(`${field} must be a valid URL`);
      }
    });

    // Show errors
    if (errors.length > 0) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Errors',
        html: `
          <div style="text-align:left">
            <ul style="padding-left:20px;">
              ${errors.map(e => `<li>${e}</li>`).join('')}
            </ul>
          </div>
        `
      });
      return;
    }

    this.loading = true;

    const token = localStorage.getItem('auth_token');
    if (!token) {
      this.loading = false;
      Swal.fire('Auth Error', 'User not authenticated!', 'error');
      return;
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const data = new FormData();
      console.log(this.countryCodes);


    Object.entries(this.formData).forEach(([key, value]) => {
      data.append(key, value ? value.toString().trim() : '');
    });

    if (this.logo) data.append('logo', this.logo);
    if (this.favicon) data.append('favicon', this.favicon);

    this.http.post(`${environment.apiUrl}/sitedetails`, data, { headers }).subscribe({
      next: () => {
        this.loading = false;
        this.showSuccess = true;

        setTimeout(() => {
          this.showSuccess = false;
          this.router.navigate(['/sitedetails']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;

        // Backend validation errors
        if (err.error && err.error.errors) {
          const backendErrors = Object.values(err.error.errors).flat();

          Swal.fire({
            icon: 'error',
            title: 'Server Validation Errors',
            html: `
              <div style="text-align:left">
                <ul style="padding-left:20px;">
                  ${backendErrors.map((e: any) => `<li>${e}</li>`).join('')}
                </ul>
              </div>
            `
          });
        } else {
          Swal.fire('Error', 'Failed to submit site details.', 'error');
        }

        console.error(err);
      }
    });
  }
}