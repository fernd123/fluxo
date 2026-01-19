import {Component, Input, ViewChild, AfterViewInit, DoCheck, NgZone} from '@angular/core';
import {FluxoDialog} from './fluxo-dialog';
import {Dialog} from 'primeng/dialog';

@Component({
    selector: 'fluxo-dialog',
    templateUrl: './fluxo-dialog.component.html',
})
export class FluxoDialogComponent implements AfterViewInit {
    display = false;
    height: number = null;
    width: number = null;
    position: string = "top";

    @Input() inject: FluxoDialog;
    @ViewChild('dialog') dialog: Dialog;

    constructor(private ngZone: NgZone) { }

    ngAfterViewInit() {
        this.inject.dialog = this.dialog;
        window.setTimeout(() => { this.display = true});
        this.ngZone.runOutsideAngular(() => {
            setTimeout(() => {
                // this.dialog.center();
            }, 0);
        });
    }

    // ngDoCheck() {
    //     this.ngZone.runOutsideAngular(() => {
    //         setTimeout(() => {
    //             if (this.dialog !== undefined && this.dialog.container !== undefined) {
    //                 if (this.height != null && this.dialog.container.offsetHeight !== this.height ||
    //                     this.width != null && this.dialog.container.offsetWidth !== this.width) {
    //                     this.dialog.center();
    //                 }
    //
    //                 this.height = this.dialog.container.offsetHeight;
    //                 this.width = this.dialog.container.offsetWidth;
    //             }
    //         }, 10);
    //     });
    // }
}
