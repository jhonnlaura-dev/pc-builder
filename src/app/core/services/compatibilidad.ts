import { Injectable } from '@angular/core';
import { Componente } from '../../models/componente.model';

@Injectable({
  providedIn: 'root'
})
export class CompatibilidadService {
  
  esCompatible(nuevoComp: Componente, buildActual: Componente[]): { valido: boolean, mensaje: string } {
    
    // 1. Regla CPU ↔ Motherboard (Socket)
    if (nuevoComp.categoria === 'CPU' || nuevoComp.categoria === 'Motherboard') {
      const cpu = nuevoComp.categoria === 'CPU' ? nuevoComp : buildActual.find(c => c.categoria === 'CPU');
      const mobo = nuevoComp.categoria === 'Motherboard' ? nuevoComp : buildActual.find(c => c.categoria === 'Motherboard');
      
      if (cpu && mobo && cpu.specs.socket !== mobo.specs.socket) {
        return { 
          valido: false, 
          mensaje: `❌ El procesador (${cpu.nombre}) y la placa madre (${mobo.nombre}) no son compatibles. Los pines donde encaja el procesador no coinciden. Te sugerimos cambiar de placa o de procesador.` 
        };
      }
    }

    // 2. Regla RAM ↔ Motherboard (Tipo de RAM)
    if (nuevoComp.categoria === 'RAM' || nuevoComp.categoria === 'Motherboard') {
      const ram = nuevoComp.categoria === 'RAM' ? nuevoComp : buildActual.find(c => c.categoria === 'RAM');
      const mobo = nuevoComp.categoria === 'Motherboard' ? nuevoComp : buildActual.find(c => c.categoria === 'Motherboard');
      
      if (ram && mobo && ram.specs.tipoRam !== mobo.specs.tipoRam) {
        return { 
          valido: false, 
          mensaje: `❌ La memoria RAM (${ram.nombre}) y la placa madre (${mobo.nombre}) no son compatibles. La placa espera un tipo de memoria (${mobo.specs.tipoRam}) pero le estás poniendo otra (${ram.specs.tipoRam}).` 
        };
      }
    }

    // 3. Regla Gabinete ↔ Motherboard (Formato)
    if (nuevoComp.categoria === 'Gabinete' || nuevoComp.categoria === 'Motherboard') {
      const gab = nuevoComp.categoria === 'Gabinete' ? nuevoComp : buildActual.find(c => c.categoria === 'Gabinete');
      const mobo = nuevoComp.categoria === 'Motherboard' ? nuevoComp : buildActual.find(c => c.categoria === 'Motherboard');
      
      if (gab && mobo && gab.specs.formato === 'mATX' && mobo.specs.formato === 'ATX') {
        return { 
          valido: false, 
          mensaje: `❌ La placa madre es muy grande para este gabinete. El gabinete es compacto (mATX) y la placa es estándar (ATX). Debes buscar un gabinete más grande.` 
        };
      }
    }

    // 4. Control de Piezas Únicas
    const esPiezaUnica = ['CPU', 'Motherboard', 'Gabinete', 'PSU'].includes(nuevoComp.categoria);
    if (esPiezaUnica && buildActual.some(c => c.categoria === nuevoComp.categoria)) {
      return { 
        valido: false, 
        mensaje: `⚠️ Ya tienes un(a) ${nuevoComp.categoria} en tu armado. Solo puedes elegir uno de este tipo (a menos que quites el actual).` 
      };
    }

    return { valido: true, mensaje: '' };
  }

  calcularConsumoEstimado(buildActual: Componente[]): number {
    let consumo = 50; 
    const cpu = buildActual.find(c => c.categoria === 'CPU');
    const gpu = buildActual.find(c => c.categoria === 'GPU');
    if (cpu && cpu.specs.tdp) consumo += cpu.specs.tdp;
    if (gpu && gpu.specs.consumoEstimado) consumo += gpu.specs.consumoEstimado;
    return consumo;
  }
}