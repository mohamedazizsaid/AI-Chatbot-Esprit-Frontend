import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FormsModule } from '@angular/forms';
import { ChatComponent } from './chat/chat.component';
import { AdminComponent } from './admin/admin.component';
import { LoginComponent } from './login/login.component';
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  declarations: [ // liste des composants/directives/pipes associés à ce module
    AppComponent, ChatComponent, AdminComponent, LoginComponent,

  ],
  imports: [
    BrowserModule, //importé par défaut dans le module racine
    AppRoutingModule,
    FormsModule,
    HttpClientModule //dans ce module on trouve la directive NgModel
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
