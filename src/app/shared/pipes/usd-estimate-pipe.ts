import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'usdEstimate',
  standalone: true
})
export class UsdEstimatePipe implements PipeTransform { // <-- El nombre es UsdEstimatePipe
  transform(value: number, tasa: number = 6.96): string {
    if (!value) return '$0.00';
    const usd = value / tasa;
    return `(≈ $${usd.toFixed(2)})`;
  }
}