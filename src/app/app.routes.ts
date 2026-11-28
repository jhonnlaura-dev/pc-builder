import { Routes } from '@angular/router';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./features/inicio/inicio').then(m => m.Inicio),
    title: 'Inicio - PC ALI Computer'
  },
  { 
    path: 'catalogo', 
    loadComponent: () => import('./features/catalogo/catalogo').then(m => m.Catalogo),
    title: 'Catálogo - PC ALI Computer'
  },
  { 
    path: 'armar', 
    loadComponent: () => import('./features/armar/armar').then(m => m.Armar),
    title: 'Armar PC - PC ALI Computer'
  },
  { 
    path: 'pedidos', 
    loadComponent: () => import('./features/pedidos/pedidos').then(m => m.Pedidos),
    title: 'Historial - PC ALI Computer'
  },
  { 
    path: 'pedidos/:id', 
    loadComponent: () => import('./features/detalle-pedido/detalle-pedido').then(m => m.DetallePedido),
    title: 'Detalle Pedido - PC ALI Computer'
  },
  { 
    path: 'configuracion', 
    loadComponent: () => import('./features/configuracion/configuracion').then(m => m.Configuracion),
    title: 'Configuración - PC ALI Computer'
  },
  { 
    path: 'admin', 
    loadComponent: () => import('./features/admin-productos/admin-productos').then(m => m.AdminProductos), 
    title: 'Admin' 
  },
  { 
    path: 'registro', 
    loadComponent: () => import('./features/registro-pedido/registro-pedido').then(m => m.RegistroPedido),
    title: 'Registro de Pedido - PC ALI Computer'
  },

  { 
    path: 'nosotros', 
    loadComponent: () => import('./features/nosotros/nosotros').then(m => m.Nosotros),
    title: 'Sobre Nosotros - PC ALI Computer'
  },

  { path: '**', redirectTo: '' } // Ruta comodín
];