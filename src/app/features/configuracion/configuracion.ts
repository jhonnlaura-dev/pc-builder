import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../../core/services/database.service';
import { ConfigService } from '../../core/services/config.service';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './configuracion.html',
  styleUrl: './configuracion.scss'
})
export class Configuracion {
  private dbService = inject(DatabaseService);
  public configService = inject(ConfigService);
  private toast = inject(ToastService);

  nuevaTasa = signal<number>(this.configService.tasaUsd());
  
  // Para la contraseña
  passwordRestaurar = signal<string>('');

  guardarTasa() {
    this.configService.actualizarTasa(this.nuevaTasa());
    this.toast.show('Tasa actualizada correctamente', 'success');
  }

  async exportar() {
    try {
      const json = await this.dbService.exportarDatos();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pc-builder-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.toast.show('Datos exportados correctamente', 'success');
    } catch (e) {
      this.toast.show('Error al exportar los datos', 'danger');
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e: any) => {
      try {
        await this.dbService.importarDatos(e.target.result);
        this.toast.show('Datos importados. Recarga la página', 'success');
      } catch (err) {
        this.toast.show('Error al importar JSON', 'danger');
      }
    };
    reader.readAsText(file);
  }

  async restaurar() {
    // CONTRASEÑA MAESTRA: "admin123"
    if (this.passwordRestaurar() !== 'admin123') {
      this.toast.show('Contraseña incorrecta', 'danger');
      return;
    }

    await this.dbService.limpiarTodo();
    this.toast.show('Restaurando datos de fábrica...', 'warning');
    setTimeout(() => window.location.reload(), 1500);
  }
}