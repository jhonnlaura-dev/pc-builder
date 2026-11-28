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
  imagen: string; // URL o ruta de la imagen
  specs: {
    socket?: string;        // Para CPU y Motherboard
    tipoRam?: string;       // 'DDR4' | 'DDR5'
    potenciaW?: number;     // Para PSU
    formato?: string;       // Para Motherboard y Gabinete
    tdp?: number;           // Para CPU
    consumoEstimado?: number; // Para GPU
  };
}