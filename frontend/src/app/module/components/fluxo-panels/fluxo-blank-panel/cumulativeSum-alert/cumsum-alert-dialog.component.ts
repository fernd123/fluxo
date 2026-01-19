import { FluxoDialogAbstract, FluxoDialogCloseEvent, FluxoDialog } from '@fluxo/shared/components/shared-components.index';
import { Component } from '@angular/core';


@Component({
  selector: 'app-cumsum-alert-dialog',
  templateUrl: './cumsum-alert-dialog.component.html',
  styleUrls: ['./cumsum-alert-dialog.component.css']
})

export class CumSumAlertDialogComponent extends FluxoDialogAbstract {
  public dialog: FluxoDialog;

  constructor() {
    super();
    this.dialog = new FluxoDialog({
      show: () => this.onShow(),
      hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
      title: '',
      style :  {width: '70em', height: '33vh', top:"-5em", left:'1em'}
    });
  }

  close(execute: boolean) {
    this.onClose(FluxoDialogCloseEvent.NONE, execute);
  }
  onShow(): void {
  }
  onClose(event: FluxoDialogCloseEvent, response?: any): void {
    return this.controller.close(event, response);
  }


}