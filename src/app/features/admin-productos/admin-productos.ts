import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../../core/services/database.service';
import { Componente } from '../../models/componente.model';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, TitleCasePipe],
  templateUrl: './admin-productos.html',
  styleUrl: './admin-productos.scss'
})
export class AdminProductos implements OnInit {
  private dbService = inject(DatabaseService);

  componentes = signal<Componente[]>([]);
  mostrarFormulario = signal<boolean>(false);
  
  // Si tiene ID, estamos editando. Si no, creando.
  componenteEditandoId = signal<number | null>(null);

  nuevoComponente = signal<Partial<Componente>>({
    nombre: '', marca: '', categoria: 'CPU', grupo: 'interno', precioBs: 0, stock: 0, imagen: '', descripcion: '', specs: {}
  });

  categorias = ['CPU', 'Motherboard', 'RAM', 'GPU', 'Almacenamiento', 'PSU', 'Cooler', 'Gabinete', 'Monitor', 'Teclado', 'Mouse', 'Audifonos'];

  async ngOnInit() {
    await this.cargarComponentes();
  }

  async cargarComponentes() {
    this.componentes.set(await this.dbService.getComponentes());
  }

  abrirFormularioNuevo() {
    this.componenteEditandoId.set(null);
    this.nuevoComponente.set({ nombre: '', marca: '', categoria: 'CPU', grupo: 'interno', precioBs: 0, stock: 0, imagen: '', descripcion: '', specs: {} });
    this.mostrarFormulario.set(true);
  }

  editar(comp: Componente) {
    this.componenteEditandoId.set(comp.id!);
    // Copiamos los datos al formulario
    this.nuevoComponente.set({ ...comp });
    this.mostrarFormulario.set(true);
  }

  toggleFormulario() {
    this.mostrarFormulario.update(v => !v);
    if (!this.mostrarFormulario()) this.componenteEditandoId.set(null);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.match(/image\/(png|jpeg|jpg|webp)/)) {
        alert('Por favor, selecciona un archivo de imagen válido (PNG, JPG o WEBP).');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.nuevoComponente.update(comp => ({ ...comp, imagen: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  }

  async guardar() {
    const comp = this.nuevoComponente();
    if (!comp.nombre || comp.precioBs === undefined || comp.stock === undefined) return;

    const specs: any = {};
    if (comp.categoria === 'CPU') specs.socket = 'AM4';
    if (comp.categoria === 'Motherboard') { specs.socket = 'AM4'; specs.tipoRam = 'DDR4'; specs.formato = 'mATX'; }
    if (comp.categoria === 'RAM') specs.tipoRam = 'DDR4';
    
    const itemParaGuardar: Componente = {
      id: this.componenteEditandoId() || undefined,
      nombre: comp.nombre!,
      marca: comp.marca!,
      categoria: comp.categoria as any,
      grupo: ['Monitor', 'Teclado', 'Mouse', 'Audifonos'].includes(comp.categoria!) ? 'externo' : 'interno',
      precioBs: Number(comp.precioBs),
      stock: Number(comp.stock),
      imagen: comp.imagen || '',
      descripcion: comp.descripcion || '',
      specs: comp.specs || specs
    };

    if (this.componenteEditandoId()) {
      await this.dbService.updateComponente(itemParaGuardar);
    } else {
      await this.dbService.addComponente(itemParaGuardar);
    }
    
    await this.cargarComponentes();
    this.toggleFormulario();
  }

  async sumarStock(comp: Componente) {
    comp.stock += 1;
    await this.dbService.updateComponente(comp);
    await this.cargarComponentes();
  }

  async borrar(comp: Componente) {
    if(confirm(`¿Seguro que quieres eliminar ${comp.nombre}?`)) {
      await this.dbService.deleteComponente(comp.id!); 
      await this.cargarComponentes();
    }
  }
}