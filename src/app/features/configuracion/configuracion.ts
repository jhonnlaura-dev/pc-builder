import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../../core/services/database.service';
import { ConfigService } from '../../core/services/config.service';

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

  mensaje = signal<string>('');
  error = signal<string>('');

  // Tasa USD
  nuevaTasa = signal<number>(this.configService.tasaUsd());

  guardarTasa() {
    this.configService.actualizarTasa(this.nuevaTasa());
    this.mensaje.set('Tasa actualizada correctamente.');
    setTimeout(() => this.mensaje.set(''), 3000);
  }

  // Exportar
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
      this.mensaje.set('Datos exportados correctamente.');
    } catch (e) {
      this.error.set('Error al exportar los datos.');
    }
  }

  // Importar
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e: any) => {
      try {
        await this.dbService.importarDatos(e.target.result);
        this.mensaje.set('Datos importados correctamente. Recarga la página para ver los cambios.');
      } catch (err) {
        this.error.set('Error al importar. Asegúrate de que el archivo sea válido.');
      }
    };
    reader.readAsText(file);
  }

  // Restaurar
  async restaurar() {
    if (confirm('¿Estás seguro? Esto borrará todos los datos y restaurará los de fábrica.')) {
      await this.dbService.limpiarTodo();
      this.mensaje.set('Datos restaurados. Recargando...');
      setTimeout(() => window.location.reload(), 1500);
    }
  }
}