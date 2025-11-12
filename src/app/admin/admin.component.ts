import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../auth.service';

interface Document {
  id: string;  // Changé en string pour MongoDB
  filename: string;
  file_type: string;
  upload_date: string;
  status: string;
}

interface Stats {
  total_documents: number;
  total_questions: number;
  active_conversations: number;
}

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  documents: Document[] = [];
  stats: Stats = {
    total_documents: 0,
    total_questions: 0,
    active_conversations: 0
  };
  
  selectedFile: File | null = null;
  uploading: boolean = false;
  uploadProgress: number = 0;
  
  private apiUrl = 'http://localhost:8000/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadDocuments();
    this.loadStats();
  }

  async loadDocuments(): Promise<void> {
    try {
      const response: any = await this.http.get(
        `${this.apiUrl}/admin/documents`,
        { headers: this.authService.getAuthHeaders() }
      ).toPromise();
      
      this.documents = response.documents;
    } catch (error) {
      console.error('Erreur chargement documents:', error);
      alert('Erreur lors du chargement des documents');
    }
  }

  async loadStats(): Promise<void> {
    try {
      const response: any = await this.http.get(
        `${this.apiUrl}/admin/stats`,
        { headers: this.authService.getAuthHeaders() }
      ).toPromise();
      
      this.stats = response;
    } catch (error) {
      console.error('Erreur chargement stats:', error);
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  async uploadDocument(): Promise<void> {
    if (!this.selectedFile) {
      alert('Veuillez sélectionner un fichier');
      return;
    }

    this.uploading = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);

    // IMPORTANT : Pour FormData, ne pas définir Content-Type
    // Le navigateur le fait automatiquement avec le bon boundary
    const user = this.authService.getCurrentUser();
    const headers = new HttpHeaders({
      'X-Username': user.username
      // PAS de Content-Type ici !
    });

    try {
      const response: any = await this.http.post(
        `${this.apiUrl}/admin/documents/upload`,
        formData,
        { headers }
      ).toPromise();

      alert(`Document uploadé avec succès!\n${response.chunks_count} chunks créés.`);
      this.selectedFile = null;
      this.loadDocuments();
      this.loadStats();

      // Reset file input
      const fileInput = document.getElementById('fileInput') as HTMLInputElement;
      if (fileInput) {
        fileInput.value = '';
      }

    } catch (error: any) {
      console.error('Erreur upload:', error);
      alert(`Erreur lors de l'upload: ${error.error?.detail || error.message}`);
    } finally {
      this.uploading = false;
    }
  }

  async deleteDocument(doc: Document): Promise<void> {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${doc.filename}" ?`)) {
      return;
    }

    try {
      await this.http.delete(
        `${this.apiUrl}/admin/documents/${doc.id}`,
        { headers: this.authService.getAuthHeaders() }
      ).toPromise();

      alert('Document supprimé avec succès');
      this.loadDocuments();
      this.loadStats();

    } catch (error: any) {
      console.error('Erreur suppression:', error);
      alert(`Erreur: ${error.error?.detail || error.message}`);
    }
  }

  async reprocessDocument(doc: Document): Promise<void> {
    if (!confirm(`Retraiter le document "${doc.filename}" ?`)) {
      return;
    }

    try {
      const response: any = await this.http.put(
        `${this.apiUrl}/admin/documents/${doc.id}/reprocess`,
        {},
        { headers: this.authService.getAuthHeaders() }
      ).toPromise();

      alert(`Document retraité!\n${response.chunks_count} chunks créés.`);
      this.loadDocuments();

    } catch (error: any) {
      console.error('Erreur retraitement:', error);
      alert(`Erreur: ${error.error?.detail || error.message}`);
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'processed': return 'badge-success';
      case 'pending': return 'badge-warning';
      case 'error': return 'badge-error';
      default: return 'badge-default';
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString('fr-FR');
  }

  getFileIcon(fileType: string): string {
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('image')) return '🖼️';
    if (fileType.includes('word')) return '📝';
    if (fileType.includes('excel')) return '📊';
    if (fileType.includes('text')) return '📃';
    return '📁';
  }
}