import { Directive, ElementRef, Input, OnInit, inject } from '@angular/core';

@Directive({
  selector: '[appStockBajo]',
  standalone: true
})
export class StockBajoDirective implements OnInit {
  @Input() appStockBajo: number = 0; 
  private el = inject(ElementRef);

  ngOnInit() {
    if (this.appStockBajo > 0 && this.appStockBajo <= 3) {
      this.el.nativeElement.style.border = '2px solid #f59e0b';
      this.el.nativeElement.style.boxShadow = '0 0 10px rgba(245, 158, 11, 0.5)';
      this.el.nativeElement.setAttribute('title', '¡Últimas unidades disponibles!');
    } else if (this.appStockBajo === 0) {
      this.el.nativeElement.style.opacity = '0.6';
    }
  }
}