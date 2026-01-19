import {Component} from '@angular/core';
import {FluxoDialog, FluxoDialogCloseEvent, FluxoDialogAbstract} from '@fluxo/shared/components/shared-components.index';

@Component({
    selector: 'app-conditions',
    templateUrl: './conditions.component.html'
})

export class ConditionsComponent extends FluxoDialogAbstract {
    public dialog: FluxoDialog;

    constructor() {
        super();
        this.dialog = new FluxoDialog({
            show: () => this.onShow(),
            hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
            title: 'Términos y Condiciones'
        });
    }

    onShow() {
    }

    closeDialog() {
        this.onClose(FluxoDialogCloseEvent.NONE);
    }

    onClose(event: FluxoDialogCloseEvent, response?: any) {
        return this.controller.close(event);
    }
}
