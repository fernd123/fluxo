import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
​
@Injectable({
  providedIn: 'root'
})
export class DataService {
​
  idPanel: any = "";
  panel = new BehaviorSubject<string>(this.idPanel);
  nombreFiltro: any="";
  filtro = new BehaviorSubject<string>(this.nombreFiltro);
  existe:any="";
  exists = new BehaviorSubject<string>(this.existe);
​
  constructor() { }
}
