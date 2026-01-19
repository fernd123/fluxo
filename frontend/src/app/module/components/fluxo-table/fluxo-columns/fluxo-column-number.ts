import { FluxoColumn } from './fluxo-column';

export class FluxoColumnNumber extends FluxoColumn {
    decimals: number = 0;
    prefix: string = '';
    sufix: string = '';

    constructor(init: Partial<FluxoColumnNumber>) {
        super();
        Object.assign(this, init);
        this.type = 'FluxoColumnNumber';
        this.styleClass = 'text-right';
    }

}