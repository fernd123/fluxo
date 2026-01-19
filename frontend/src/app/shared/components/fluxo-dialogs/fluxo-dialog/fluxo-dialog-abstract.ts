import { Input, Directive } from '@angular/core';
import { FluxoDialogCloseEvent } from './fluxo-dialog';
import { FluxoDialogController } from './fluxo-dialog-controller';
import * as _ from 'lodash';
@Directive()
export abstract class FluxoDialogAbstract {
  visible = false;

  _controller: FluxoDialogController;
  @Input('controller')
  set controller(value: FluxoDialogController) {
    const me = this;
    me._controller = value;
    if (!_.isNil(me._controller)) {
      me.visible = true;
    }
  }
  get controller(): FluxoDialogController {
    return this._controller;
  }

  abstract onShow(): void;
  abstract onClose(event: FluxoDialogCloseEvent, response?: any): void;
}
