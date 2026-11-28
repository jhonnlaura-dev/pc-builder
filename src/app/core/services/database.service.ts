import { Injectable } from '@angular/core';
import { Componente } from '../../models/componente.model';
import { Pedido } from '../../models/pedido.model';
import { Config } from '../../models/config.model';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private dbName = 'PcBuilderDB';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  constructor() {
    this.initDB();
  }

  // 1. Inicializar la base de datos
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
        
        // Crear tabla de Componentes
        if (!db.objectStoreNames.contains('componentes')) {
          const store = db.createObjectStore('componentes', { keyPath: 'id', autoIncrement: true });
          store.createIndex('categoria', 'categoria');
        }

        // Crear tabla de Pedidos
        if (!db.objectStoreNames.contains('pedidos')) {
          const store = db.createObjectStore('pedidos', { keyPath: 'id', autoIncrement: true });
          store.createIndex('estado', 'estado');
        }
      };
    });
  }

  // 2. Métodos genéricos para evitar repetir código
  private async getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    if (!this.db) {
      await this.initDB();
    }
    const transaction = this.db!.transaction(storeName, mode);
    return transaction.objectStore(storeName);
  }

  // --- CRUD de COMPONENTES ---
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

  // --- CRUD de PEDIDOS ---
  async getPedidos(): Promise<Pedido[]> {
    const store = await this.getStore('pedidos');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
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

  async addPedido(pedido: Pedido): Promise<number> {
    const store = await this.getStore('pedidos', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.add(pedido);
      request.onsuccess = () => resolve(request.result as number);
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
}