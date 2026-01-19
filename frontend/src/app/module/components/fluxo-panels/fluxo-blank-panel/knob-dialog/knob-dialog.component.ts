import { Component,  ViewChild } from "@angular/core";
import { FluxoDialog, FluxoDialogAbstract, FluxoDialogCloseEvent } from "@fluxo/shared/components/shared-components.index";
import { PanelChart } from "../panel-charts/panel-chart";
import { PanelChartComponent } from "../panel-charts/panel-chart.component";

@Component({
  selector: 'knob-dialog',
  templateUrl: './knob-dialog.component.html'
})

export class KnobDialogComponent extends FluxoDialogAbstract  {

  @ViewChild('PanelChartComponent', { static: false }) myPanelChartComponent: PanelChartComponent;

  public dialog: FluxoDialog;
  public panelChartConfig: PanelChart = new PanelChart();
  public color:string = '';
  public min:number;
  public max: number; 
  public limitInQuery : boolean;
  public display:boolean=false;

  constructor(){
    super();

    this.dialog = new FluxoDialog({
      show: () => this.onShow(),
      hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
      title: $localize`:@@ChartProps:PROPIEDADES DEL GRAFICO`
    });
    this.dialog.style = { width: '80%', height: '70%', top:"-4em", left:'1em'};
  }

  onShow(): void {

    this.panelChartConfig = this.controller.params.panelChart;
    setTimeout(_=> {
      this.color = this.myPanelChartComponent.componentRef.instance.color;
      const limits = this.myPanelChartComponent.componentRef.instance.limits;
      this.min = limits[0];
      this.max = limits[1];
    })
    this.limitInQuery = this.controller.params.panelChart.data.labels.length === 2 ? true : false;
    this.display = true;
  }
  onClose(event: FluxoDialogCloseEvent, response?: any): void {
    return this.controller.close(event, response);
  }

  handleInputColor(){
    if(this.color.length > 6){
      this.myPanelChartComponent.componentRef.instance.color = this.color;
    }
  }

  saveChartConfig(){

    const properties = {
      color:this.color,
      limits:[this.min, this.max]
    }
    this.onClose(FluxoDialogCloseEvent.UPDATE,properties)

  }

  closeChartConfig(){
    this.onClose(FluxoDialogCloseEvent.NONE);
  }



}