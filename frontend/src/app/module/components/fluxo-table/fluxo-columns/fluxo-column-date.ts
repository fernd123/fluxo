import { FluxoColumn } from './fluxo-column';

export class FluxoColumnDate extends FluxoColumn {
    
    constructor(init: Partial<FluxoColumnDate>) {
        super();
        Object.assign(this, init);
        this.type = 'FluxoColumnDate';
        this.styleClass = 'text-left';
    }
}