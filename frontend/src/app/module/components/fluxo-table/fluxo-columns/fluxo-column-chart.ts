import {FluxoColumn} from '@fluxo/components/fluxo-table/fluxo-columns/fluxo-column';

export class FluxoColumnChart extends FluxoColumn {
   
    constructor(init: Partial<FluxoColumnChart>) {
        super();
        Object.assign(this, init);
        this.type = 'FluxoColumnChart';
        this.styleClass = 'text-center';
    }
}