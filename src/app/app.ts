import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DatabaseService } from './core/services/database.service';
import { Componente } from './models/componente.model';
import { Navbar } from './shared/components/navbar/navbar';
import { ToastContainer } from './shared/components/toast-container/toast-container'; // NUEVO

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar, ToastContainer], // AGREGADO AQUI
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  // ... (deja el resto del código igual)
  private dbService = inject(DatabaseService);
  
  private componentesSeed: Componente[] = [
    // ... tus datos seed ...
  ];

  async ngOnInit() {
    // ... tu lógica de seed ...
  }
}