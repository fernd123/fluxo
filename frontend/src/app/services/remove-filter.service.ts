import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
​
@Injectable({
  providedIn: 'root'
})
export class DataService {
​
  testVariable: any = "";
  idFilterRemove = new BehaviorSubject<string>(this.testVariable);
​
  constructor() { }
}
