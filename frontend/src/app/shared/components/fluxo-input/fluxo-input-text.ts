import { FluxoInput } from './fluxo-input';

export class FluxoInputText extends FluxoInput {
    
    constructor(init?: Partial<FluxoInputText>) {
        super(init.ngModel);
        Object.assign(this, init);

        this.type = 'FluxoInputText';

    }

    reset() {
        this._model.reset('');
    }
}