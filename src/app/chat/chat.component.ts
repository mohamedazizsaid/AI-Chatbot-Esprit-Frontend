import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: any[];
}

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit {
  messages: Message[] = [];
  userQuestion: string = '';
  loading: boolean = false;
  conversationId: string | null = null;
  
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.addWelcomeMessage();
  }

  addWelcomeMessage(): void {
    this.messages.push({
      role: 'assistant',
      content: `Bonjour ! Je suis l'assistant virtuel de la faculté. 
      
Je peux vous aider avec :
- Les emplois du temps
- Les procédures administratives
- Les informations sur les cours
- Les dates importantes
- Et bien plus encore !

Comment puis-je vous aider aujourd'hui ?`,
      timestamp: new Date()
    });
  }

  async sendMessage(): Promise<void> {
    if (!this.userQuestion.trim()) {
      return;
    }

    // Ajouter la question de l'utilisateur
    this.messages.push({
      role: 'user',
      content: this.userQuestion,
      timestamp: new Date()
    });

    const question = this.userQuestion;
    this.userQuestion = '';
    this.loading = true;

    try {
      const response: any = await this.http.post(`${this.apiUrl}/chat`, {
        question: question,
        conversation_id: this.conversationId
      }).toPromise();

      this.conversationId = response.conversation_id;

      // Ajouter la réponse du chatbot
      this.messages.push({
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
        sources: response.sources
      });

      // Scroll vers le bas
      setTimeout(() => this.scrollToBottom(), 100);

    } catch (error) {
      console.error('Erreur:', error);
      this.messages.push({
        role: 'assistant',
        content: 'Désolé, une erreur s\'est produite. Veuillez réessayer.',
        timestamp: new Date()
      });
    } finally {
      this.loading = false;
    }
  }

  scrollToBottom(): void {
    const chatContainer = document.querySelector('.chat-messages');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  clearChat(): void {
    this.messages = [];
    this.conversationId = null;
    this.addWelcomeMessage();
  }
}