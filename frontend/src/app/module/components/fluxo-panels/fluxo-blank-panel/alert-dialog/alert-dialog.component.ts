import { FluxoDialogAbstract, FluxoDialogCloseEvent, FluxoDialog } from '@fluxo/shared/components/shared-components.index';
import { Component } from '@angular/core';


@Component({
  selector: 'app-alert-dialog',
  templateUrl: './alert-dialog.component.html',
  styleUrls: ['./alert-dialog.component.css']
})

export class AlertDialogComponent extends FluxoDialogAbstract {
  public dialog: FluxoDialog;

  constructor() {
    super();
    this.dialog = new FluxoDialog({
      show: () => this.onShow(),
      hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
      title: '',
      style :  {width: '55%', height: '45%', top:"-4em", left:'1em'}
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