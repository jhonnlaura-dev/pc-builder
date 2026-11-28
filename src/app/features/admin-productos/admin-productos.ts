import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../../core/services/database.service';
import { ToastService } from '../../core/services/toast'; // Para avisos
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
  private toast = inject(ToastService);

  componentes = signal<Componente[]>([]);
  mostrarFormulario = signal<boolean>(false);
  componenteEditandoId = signal<number | null>(null);

  categoriaActiva = signal<string>('CPU');

  nuevoComponente = signal<Partial<Componente>>({
    nombre: '', marca: '', categoria: 'CPU', grupo: 'interno', precioBs: 0, stock: 0, imagen: '', descripcion: '', specs: {}
  });

  categorias = ['CPU', 'Motherboard', 'RAM', 'GPU', 'Almacenamiento', 'PSU', 'Cooler', 'Gabinete', 'Monitor', 'Teclado', 'Mouse', 'Audifonos'];

  productosFiltrados = computed(() => {
    return this.componentes().filter(c => c.categoria === this.categoriaActiva());
  });

  async ngOnInit() {
    await this.cargarComponentes();
  }

  async cargarComponentes() {
    const comps = await this.dbService.getComponentes();
    this.componentes.set(comps.sort((a, b) => a.nombre.localeCompare(b.nombre)));
  }

  abrirFormularioNuevo() {
    this.componenteEditandoId.set(null);
    this.nuevoComponente.set({ nombre: '', marca: '', categoria: this.categoriaActiva() as any, grupo: 'interno', precioBs: 0, stock: 0, imagen: '', descripcion: '', specs: {} });
    this.mostrarFormulario.set(true);
  }

  editar(comp: Componente) {
    this.componenteEditandoId.set(comp.id!);
    // Copia profunda para no modificar la tabla en vivo mientras se edita
    this.nuevoComponente.set(JSON.parse(JSON.stringify(comp))); 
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
        this.toast.show('Selecciona una imagen válida (PNG, JPG o WEBP).', 'danger');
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
    if (!comp.nombre || comp.precioBs === undefined || comp.stock === undefined) {
      this.toast.show('Completa los campos obligatorios', 'warning');
      return;
    }

    // Specs básicas de prueba
    const specs: any = {};
    if (comp.categoria === 'CPU') specs.socket = 'AM4';
    if (comp.categoria === 'Motherboard') { specs.socket = 'AM4'; specs.tipoRam = 'DDR4'; specs.formato = 'mATX'; }
    if (comp.categoria === 'RAM') specs.tipoRam = 'DDR4';
    
    const itemParaGuardar: Componente = {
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

    const idEditando = this.componenteEditandoId();

    try {
      if (idEditando) {
        // ACTUALIZAR (Tiene ID)
        itemParaGuardar.id = idEditando;
        await this.dbService.updateComponente(itemParaGuardar);
        this.toast.show('Producto actualizado', 'success');
      } else {
        // CREAR (No tiene ID, no se le asigna el campo)
        await this.dbService.addComponente(itemParaGuardar);
        this.toast.show('Producto creado con éxito', 'success');
      }

      // Recargamos la tabla y nos movemos a la categoría del producto
      this.categoriaActiva.set(itemParaGuardar.categoria);
      await this.cargarComponentes();
      this.toggleFormulario();
    } catch (error) {
      console.error(error);
      this.toast.show('Error al guardar el producto', 'danger');
    }
  }

  async sumarStock(comp: Componente) {
    comp.stock += 1;
    await this.dbService.updateComponente(comp);
    await this.cargarComponentes();
    this.toast.show(`Stock de ${comp.nombre} actualizado (+1)`, 'info');
  }

  async borrar(comp: Componente) {
    if(confirm(`¿Seguro que quieres eliminar ${comp.nombre}?`)) {
      await this.dbService.deleteComponente(comp.id!); 
      await this.cargarComponentes();
      this.toast.show('Producto eliminado', 'info');
    }
  }
}