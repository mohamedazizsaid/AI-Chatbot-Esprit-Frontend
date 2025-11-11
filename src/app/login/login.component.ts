import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username: string = '';
  password: string = '';
  loading: boolean = false;
  errorMessage: string = '';

  private apiUrl = 'http://localhost:8000/api';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Vérifier si déjà connecté
    const token = localStorage.getItem('admin_token');
    if (token) {
      this.router.navigate(['/admin']);
    }
  }

  async login(): Promise<void> {
    if (!this.username || !this.password) {
      this.errorMessage = 'Veuillez remplir tous les champs';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    try {
      const response: any = await this.http.post(`${this.apiUrl}/auth/login`, {
        username: this.username,
        password: this.password
      }).toPromise();

      // Sauvegarder le token
      localStorage.setItem('admin_token', response.access_token);
      localStorage.setItem('user_role', response.role);

      // Rediriger selon le rôle
      if (response.role === 'admin') {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/']);
      }

    } catch (error: any) {
      console.error('Erreur login:', error);
      this.errorMessage = 'Identifiants incorrects. Veuillez réessayer.';
    } finally {
      this.loading = false;
    }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.login();
    }
  }
}