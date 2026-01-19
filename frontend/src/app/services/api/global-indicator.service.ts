import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';


@Injectable()
export class GlobalIndicatorService  {


    reloadGlobalIndicator: boolean = false;
    reloadGlobalIndicatorEmitter = new BehaviorSubject<boolean>(this.reloadGlobalIndicator);

    panelReloadGlobalIndicator:any=null;
    panelReloadGlobalIndicatorEmitter = new BehaviorSubject<any>(this.panelReloadGlobalIndicator);

    constructor() {
        
    }
}
