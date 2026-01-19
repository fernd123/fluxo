import { Component, ViewChild } from '@angular/core';
import { FluxoDialog, FluxoDialogAbstract, FluxoDialogCloseEvent } from '@fluxo/shared/components/shared-components.index';



@Component({
  selector: 'app-title-dialog',
  templateUrl: './quill-editor.component.html',
  // styleUrls: ['./kpi-dialog.component.css']
})

export class TitleDialogComponent extends FluxoDialogAbstract {

  // @ViewChild('Editor') editor: any;

  public dialog : FluxoDialog;
  public title : string;

  constructor() {

    super();

    this.dialog = new FluxoDialog({
      show: () => this.onShow(),
      hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
      title: $localize`:@@ChartProps:PROPIEDADES DEL GRAFICO`
    });
    this.dialog.style = { width: '80%', height: '70%', top:"-4em", left:'1em'};
  }

  onShow(): void {
    this.title = this.controller.params.title;
  }
  onClose(event: FluxoDialogCloseEvent, response?: any): void {
    return this.controller.close(event, response);
  }

  saveChartConfig() {
    this.onClose(FluxoDialogCloseEvent.UPDATE,
      {
        title:this.title
      });
  }
  closeChartConfig() {
    this.onClose(FluxoDialogCloseEvent.NONE);
  }

}