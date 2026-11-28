import { Injectable } from '@angular/core';
import { Componente } from '../../models/componente.model';

@Injectable({
  providedIn: 'root'
})
export class CompatibilidadService {
  
  // Valida si un componente nuevo es compatible con la build actual
  esCompatible(nuevoComp: Componente, buildActual: Componente[]): { valido: boolean, mensaje: string } {
    
    // 1. Regla CPU ↔ Motherboard (Socket)
    if (nuevoComp.categoria === 'CPU' || nuevoComp.categoria === 'Motherboard') {
      const cpu = nuevoComp.categoria === 'CPU' ? nuevoComp : buildActual.find(c => c.categoria === 'CPU');
      const mobo = nuevoComp.categoria === 'Motherboard' ? nuevoComp : buildActual.find(c => c.categoria === 'Motherboard');
      
      if (cpu && mobo && cpu.specs.socket !== mobo.specs.socket) {
        return { valido: false, mensaje: `Socket incompatible: El CPU es ${cpu.specs.socket} y la placa es ${mobo.specs.socket}.` };
      }
    }

    // 2. Regla RAM ↔ Motherboard (Tipo de RAM)
    if (nuevoComp.categoria === 'RAM' || nuevoComp.categoria === 'Motherboard') {
      const ram = nuevoComp.categoria === 'RAM' ? nuevoComp : buildActual.find(c => c.categoria === 'RAM');
      const mobo = nuevoComp.categoria === 'Motherboard' ? nuevoComp : buildActual.find(c => c.categoria === 'Motherboard');
      
      if (ram && mobo && ram.specs.tipoRam !== mobo.specs.tipoRam) {
        return { valido: false, mensaje: `RAM incompatible: La placa soporta ${mobo.specs.tipoRam} y la RAM es ${ram.specs.tipoRam}.` };
      }
    }

    // 3. Regla Gabinete ↔ Motherboard (Formato)
    if (nuevoComp.categoria === 'Gabinete' || nuevoComp.categoria === 'Motherboard') {
      const gab = nuevoComp.categoria === 'Gabinete' ? nuevoComp : buildActual.find(c => c.categoria === 'Gabinete');
      const mobo = nuevoComp.categoria === 'Motherboard' ? nuevoComp : buildActual.find(c => c.categoria === 'Motherboard');
      
      // Si el gabinete es mATX, soporta mATX y ITX, pero no ATX (regla simplificada)
      if (gab && mobo && gab.specs.formato === 'mATX' && mobo.specs.formato === 'ATX') {
        return { valido: false, mensaje: `El gabinete mATX no soporta una placa ATX.` };
      }
    }

    // 4. Control de Piezas Únicas (No 2 CPUs, no 2 placas, etc.)
    const esPiezaUnica = ['CPU', 'Motherboard', 'Gabinete', 'PSU'].includes(nuevoComp.categoria);
    if (esPiezaUnica && buildActual.some(c => c.categoria === nuevoComp.categoria)) {
      return { valido: false, mensaje: `Solo puedes agregar un(a) ${nuevoComp.categoria} a la build.` };
    }

    return { valido: true, mensaje: '' };
  }

  // Calcula los Watts necesarios de la fuente
  calcularConsumoEstimado(buildActual: Componente[]): number {
    let consumo = 50; // Base
    const cpu = buildActual.find(c => c.categoria === 'CPU');
    const gpu = buildActual.find(c => c.categoria === 'GPU');
    if (cpu && cpu.specs.tdp) consumo += cpu.specs.tdp;
    if (gpu && gpu.specs.consumoEstimado) consumo += gpu.specs.consumoEstimado;
    return consumo;
  }
}