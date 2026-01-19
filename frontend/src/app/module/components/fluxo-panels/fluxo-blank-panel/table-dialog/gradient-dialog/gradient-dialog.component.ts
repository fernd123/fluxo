import { Component } from "@angular/core";
import { FluxoDialog, FluxoDialogAbstract, FluxoDialogCloseEvent } from "@fluxo/shared/components/shared-components.index";

@Component({
  selector: 'fluxo-table-gradient-dialog',
  templateUrl: './gradient-dialog.component.html',
  // styleUrls: ['../../../../../../assets/sass/fluxo-styles/components/table-dialog.component.css']
})

export class TableGradientDialogComponent extends FluxoDialogAbstract{

  public dialog: FluxoDialog;
  public min : string = '#ffffff';
  public max: string = '#e85656';
  public noStyle : boolean = false;

  constructor() {
    super();

    this.dialog = new FluxoDialog({
      show: () => this.onShow(),
      hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
    });

    this.dialog.style = { width: '40%', height: '35%', 'top': '-4em', 'left': '1em' };
  }

  closeDialog(){
    this.onClose(FluxoDialogCloseEvent.NONE);
  }

  onShow(): void {
    let title = $localize`:@@gradientTitle:Código de color para la columna: `;
    this.dialog.title =  `${title} ${this.controller.params.col.header}`;
    if(this.controller.params.style){
      this.min = this.controller.params.style.min;
      this.max = this.controller.params.style.max;
    }
  }
  onClose(event: FluxoDialogCloseEvent, response?: any): void {
    return this.controller.close(event, response);
  }
  saveGradientConfig(){
    const properties = this.noStyle ? {col:this.controller.params.col.field, noStyle:true} : {col: this.controller.params.col.field, min:this.min, max :this.max}
    this.onClose(FluxoDialogCloseEvent.UPDATE, properties);
  }

}