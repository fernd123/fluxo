import { FluxoPanel } from '@fluxo/models/dashboard-models/fluxo-panel.model';

export class FluxoTitlePanel extends FluxoPanel {
    fontsize: string;
    color: string;

    constructor(init?: Partial<FluxoTitlePanel>) {
        super(init);
        Object.assign(this, init);
    }

}