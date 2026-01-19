import {Component, Input, OnInit} from '@angular/core';
import { FluxoPageDialog } from './fluxo-page-dialog';

@Component({
    selector: 'fluxo-page-dialog',
    templateUrl: 'fluxo-page-dialog.component.html',
    styles: []
})
export class FluxoPageDialogComponent implements OnInit {
    @Input() inject: FluxoPageDialog;

    public newText: string;
    public clicked: boolean = false;
    public ptooltipTitle: string = $localize`:@@ptooltipTitle: Titulo del panel. Click para editar`;

    constructor() {
    }

    ngOnInit(): void {
        this.newText = this.inject.title;
    }

    setTitle() {
        this.clicked = true;
    }

    getTitle() {
        return this.newText;
    }

}
