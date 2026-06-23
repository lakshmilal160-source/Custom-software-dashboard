import { Component, signal } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { RouterOutlet } from '@angular/router';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { Sidebar } from './components/sidebar/sidebar';
import Swal from 'sweetalert2';
import { lastValidationError, lastValidationTimestamp, clearValidationError } from './services/error.interceptor';

// Monkey-patch Swal.fire globally to automatically show detailed validation errors
const originalFire = Swal.fire;
Swal.fire = function(this: any, ...args: any[]): any {
  const timeDiff = Date.now() - lastValidationTimestamp;
  if (lastValidationError && timeDiff < 1000) {
    const errorMsg = lastValidationError;
    clearValidationError();

    if (args.length === 3 && typeof args[0] === 'string' && typeof args[1] === 'string') {
      return (originalFire as any).call(this, {
        title: args[0],
        html: errorMsg,
        icon: 'error'
      });
    } else if (args.length === 1 && typeof args[0] === 'object') {
      const options = { ...args[0] };
      options.html = errorMsg;
      delete options.text;
      return (originalFire as any).call(this, options);
    }
  }
  return (originalFire as any).apply(this, args);
} as any;


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Header, Footer, RouterOutlet, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  showLayout = signal(true);

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const url = event.urlAfterRedirects;
        const hiddenRoutes = ['/login', '/'];
        this.showLayout.set(!hiddenRoutes.includes(url));
      });
  }
}

