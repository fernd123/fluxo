import { FluxoDialogCloseEvent } from './fluxo-dialog';

export class FluxoDialogController {
  params: any;
  close: (event: FluxoDialogCloseEvent, response?: any) => void = () => {};

  constructor(init: Partial<FluxoDialogController>) {
    Object.assign(this, init);
  }
}
