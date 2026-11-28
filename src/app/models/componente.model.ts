export type CategoriaComponente = 'CPU' | 'Motherboard' | 'RAM' | 'GPU' | 'Almacenamiento' | 'PSU' | 'Cooler' | 'Gabinete' | 'Monitor' | 'Teclado' | 'Mouse' | 'Audifonos';
export type GrupoComponente = 'interno' | 'externo';

export interface Componente {
  id?: number; // Opcional porque al crearlo en IndexedDB se autogenera
  nombre: string;
  marca: string;
  categoria: CategoriaComponente;
  grupo: GrupoComponente;
  precioBs: number;
  stock: number;
  imagen: string; // Aquí irá la URL o el Base64 de la imagen local
  descripcion?: string; // NUEVO CAMPO
  specs: {
    socket?: string;
    tipoRam?: string;
    potenciaW?: number;
    formato?: string;
    tdp?: number;
    consumoEstimado?: number;
  };
}