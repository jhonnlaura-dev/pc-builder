import { Injectable } from '@angular/core';
import { Componente } from '../../models/componente.model';
import { Pedido } from '../../models/pedido.model';
import { Usuario } from '../../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private dbName = 'PcBuilderDB';
  private dbVersion = 2; 
  private db: IDBDatabase | null = null;

  constructor() {
    this.initDB();
  }

  private initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = (event) => reject('Error abriendo IndexedDB');

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains('componentes')) {
          const store = db.createObjectStore('componentes', { keyPath: 'id', autoIncrement: true });
          store.createIndex('categoria', 'categoria');
        }

        if (!db.objectStoreNames.contains('pedidos')) {
          const store = db.createObjectStore('pedidos', { keyPath: 'id', autoIncrement: true });
          store.createIndex('estado', 'estado');
        }

        if (!db.objectStoreNames.contains('usuarios')) {
          db.createObjectStore('usuarios', { keyPath: 'id', autoIncrement: true });
        }
      };
    });
  }

  private async getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    if (!this.db) await this.initDB();
    const transaction = this.db!.transaction(storeName, mode);
    return transaction.objectStore(storeName);
  }

  // --- COMPONENTES ---
  async getComponentes(): Promise<Componente[]> {
    const store = await this.getStore('componentes');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addComponente(comp: Componente): Promise<number> {
    const store = await this.getStore('componentes', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.add(comp);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async updateComponente(comp: Componente): Promise<void> {
    const store = await this.getStore('componentes', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(comp);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteComponente(id: number): Promise<void> {
    const store = await this.getStore('componentes', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- USUARIOS ---
  async getUsuarios(): Promise<Usuario[]> {
    const store = await this.getStore('usuarios');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addUsuario(user: Usuario): Promise<number> {
    const store = await this.getStore('usuarios', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.add(user);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  // --- PEDIDOS ---
  async getPedidos(): Promise<Pedido[]> {
    const store = await this.getStore('pedidos');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addPedido(pedido: Pedido): Promise<number> {
    const store = await this.getStore('pedidos', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.add(pedido);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async getPedidoPorId(id: number): Promise<Pedido | undefined> {
    const store = await this.getStore('pedidos');
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async updatePedido(pedido: Pedido): Promise<void> {
    const store = await this.getStore('pedidos', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(pedido);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
  // Buscar clientes por nombre o CI en pedidos anteriores
  async buscarClientes(query: string): Promise<any[]> {
    const pedidos = await this.getPedidos();
    const q = query.toLowerCase().trim();
    if (!q) return [];

    // Filtramos pedidos donde el cliente coincida
    const clientes = pedidos
      .filter(p => p.cliente.nombre.toLowerCase().includes(q) || p.cliente.ci.includes(q))
      .map(p => p.cliente);

    // Quitamos duplicados (si el mismo cliente compró varias veces)
    return Array.from(new Set(clientes.map(c => c.ci))).map(ci => {
      return clientes.find(c => c.ci === ci);
    });
  }

  // --- EXPORTAR / IMPORTAR ---
  async exportarDatos(): Promise<string> {
    const componentes = await this.getComponentes();
    const pedidos = await this.getPedidos();
    const usuarios = await this.getUsuarios();
    return JSON.stringify({ componentes, pedidos, usuarios }, null, 2);
  }

  async importarDatos(jsonString: string): Promise<void> {
    const data = JSON.parse(jsonString);
    
    // Limpiamos las tablas y volvemos a cargar
    const storeComp = await this.getStore('componentes', 'readwrite');
    await new Promise<void>((resolve, reject) => {
      const req = storeComp.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject();
    });

    const storePed = await this.getStore('pedidos', 'readwrite');
    await new Promise<void>((resolve, reject) => {
      const req = storePed.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject();
    });

    // Insertar de nuevo
    if (data.componentes) {
      for (const comp of data.componentes) {
        await this.addComponente(comp);
      }
    }
    if (data.pedidos) {
      for (const ped of data.pedidos) {
        await this.addPedido(ped);
      }
    }
  }

  async limpiarTodo(): Promise<void> {
    const storeComp = await this.getStore('componentes', 'readwrite');
    await new Promise<void>((resolve) => {
      const req = storeComp.clear();
      req.onsuccess = () => resolve();
    });

    const storePed = await this.getStore('pedidos', 'readwrite');
    await new Promise<void>((resolve) => {
      const req = storePed.clear();
      req.onsuccess = () => resolve();
    });
  }

}