import { FluxoColumn } from './fluxo-column';

export class FluxoColumnText extends FluxoColumn {
    constructor(init: Partial<FluxoColumnText>) {
        super();
        Object.assign(this, init);
        this.type = 'FluxoColumnText';
    }
}
