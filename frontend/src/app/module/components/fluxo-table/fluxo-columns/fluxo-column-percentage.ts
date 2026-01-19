import { FluxoColumn } from './fluxo-column';

export class FluxoColumnPercentage extends FluxoColumn {

  constructor(init: Partial<FluxoColumnPercentage>) {
      super();
      Object.assign(this, init);
      this.type = 'FluxoColumnPercentage';
  }

}