import {AfterViewInit, Component, Input, ViewChild, ViewEncapsulation} from '@angular/core';
import {FluxoContextMenu} from '@fluxo/shared/components/fluxo-context-menu/fluxo-context-menu';
import {Dialog} from 'primeng/dialog';


@Component({
    selector: 'fluxo-context-menu',
    templateUrl: './fluxo-context-menu.component.html',
    encapsulation: ViewEncapsulation.None
})

export class FluxoContextMenuComponent implements AfterViewInit {
    @Input() inject: FluxoContextMenu;
    @ViewChild('dialog') dialog: Dialog;

    constructor() {
    }

    ngAfterViewInit() {
        this.inject.dialog = this.dialog;
    }

}
