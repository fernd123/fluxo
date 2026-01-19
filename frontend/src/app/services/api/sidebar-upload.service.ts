import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';


@Injectable()
export class SidebarUploadService  {


      uploadDirectAccess: boolean = false;
      uploadDirectAccessEmitter = new BehaviorSubject<boolean>(this.uploadDirectAccess);

    constructor() {
        
    }
}
