import { Component, ElementRef, ViewChild, ViewChildren } from '@angular/core';
import {
    GlobalFiltersService,
    AlertService,
    DashboardService,
    FileUtiles,
    QueryBuilderService
} from '@fluxo/services/service.index';
import { FluxoDialog, FluxoDialogCloseEvent, FluxoDialogAbstract, FluxoDatePickerComponent } from '@fluxo/shared/components/shared-components.index';
import Swal from 'sweetalert2';


@Component({
    selector: 'global-indicator-dialog',
    templateUrl: './global-indicator-dialog.component.html',
    styleUrls: ['../dashboard.component.css', './global-indicator-dialog.component.css']
})

export class GlobalIndicatorDialogComponent extends FluxoDialogAbstract {

    public dialog: FluxoDialog;
    public dashboard: any;

    // Dialog  vars
    public rangeDates: Date[];
    public selectedRange: string = null;

    // FER
    step: number = 1; // Indica el paso por el que vamos
    labelGlobalFilterButton: string = "Siguiente";
    conditionStyles: any = {
        optimum: {
            color: "#1bf295",
            text: ""
        },
        danger: {
            color: "#ff0000",
            text: ""
        },
        alert: {
            color: "#ff6f00",
            text: ""
        },
        info: {
            color: "#00bfff",
            text: ""
        } 
    };
    priorityLabelList: any[] =  [{title: "Condición Óptima", value: "optimum"}, {title:"Peligro", value: "danger"}, {title:"Alerta", value: "alert"}, {title:"Informativo", value:"info"}];
    selectedPriorityRule: any = null;

    globalPanel: any;
    panels: any = [];
    panelPriorityList: any = [];
    value: number = null;
    operand: string = null;
    type: string = "";
    color: string = "";
    alerts: any = [];
    newRule: boolean = false;
    conditionLabel: string = "";
    selectedPanel: any = null;

    conditionRuleList: any = [];

    // Global filters vars
    public filtersList: Array<{ table, column, panelList, data, selectedItems, selectedRange, id, isGlobal, applyToAll }> = [];

    //strings
    public header1: string = $localize`:@@aplyToAllPanelsH5: 1- Definir estilos según la prioridad`;
    public header2: string = $localize`:@@filterForH5: 2- Definición de reglas aplicadas a cada indicador`;
    public header3_1: string = $localize`:@@filterForH5: Reglas del indicador`;

    @ViewChild("conditionLabelCondition") conditionLabelCondition: any;
    @ViewChild("conditionLabel") conditionLabelHTML: any;


    constructor(private globalFiltersService: GlobalFiltersService,
        private dashboardService: DashboardService,
        private queryBuilderService: QueryBuilderService,
        private fileUtils: FileUtiles,
        private alertService: AlertService) {
        super();
        this.dialog = new FluxoDialog({
            show: () => this.onShow(),
            hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
            title: $localize`:@@DashboardFilters:INDICADOR GLOBAL`,
        });
        this.dialog.style = { width: '70%' };
    }

    onShow() {
        this.dashboard = this.controller.params;
        this.panels = this.controller.params.panels.filter(panel => { return panel.type != 1 });
        this.globalPanel = this.controller.params.globalPanel;
        if(this.globalPanel != undefined){
            this.conditionRuleList = this.globalPanel.conditionRule;
            this.conditionStyles = this.globalPanel.conditionStyles;
            this.conditionLabel = this.getConditionLabel(this.conditionRuleList);
        }
        //this.selectPanelToFilter(this.dashboard.panels.filter(p => p.content)[0]);
    }

    // FER
    addPanelPriority(panel: any, option: any) {
        let priorityFound = false;
        let value = option.target.options[option.target.selectedIndex].value;
        let panelPriority = { panel: panel, priority: value };

        // Buscar si esa prioridad ya está definida anteriormente
        for (let i = 0; i < this.panelPriorityList.length; i++) {
            if (this.panelPriorityList[i].panel.id === panel.id) {
                priorityFound = true;
                this.panelPriorityList[i].priority = value;

            }
        }
        // Si no se ha encontrado, se anyade
        if (!priorityFound && panelPriority.priority !== '--') { // Si se selecciona que no tiene prioridad no se tiene en cuenta
            this.panelPriorityList.push(panelPriority);
        }
    }

    // Alertas
    addAlert() {
        if(this.value == null || this.operand == null ){
            Swal.fire({
                icon: 'warning',
                showConfirmButton: true,
                title: `Valor Obligatorio`,
                text: `Por favor, rellene los campos 'Valor' y 'Operador' para añadir una nueva condición`,
                showCancelButton: false,
                confirmButtonColor: '#3085d6',
                confirmButtonText: $localize`:@@AddFiltersWarningButton:Entendido`
            });
            return;
        }
        this.alerts.push(
            {
                value: this.value ? this.value : 0,
                operand: this.operand,
                color: this.color,
                type: this.type,
                panel: this.selectedPanel
            });
        this.value = null;
        this.operand = null;
        this.color = "";
        this.type = "";
        this.conditionLabel = this.getConditionLabelHTML(this.alerts);
        this.conditionLabelCondition.nativeElement.innerHTML = this.conditionLabel;
    }

    /**
     * Borrar una alerta de una condicion
     * @param item
     */
    deleteAlert(item) {
        
        this.alerts = this.alerts.filter(alert => {
            return alert.operand !== item.operand || alert.value !== item.value || alert.color !== item.color || alert.panel !== item.panel
        });
        this.conditionLabel = this.getConditionLabelHTML(this.alerts);
        this.conditionLabelCondition.nativeElement.innerHTML = this.conditionLabel;
    }

    /**
     * Borrar una condición definida
     * @param item
     */
    deleteRule(item) {
        this.conditionRuleList = this.conditionRuleList.filter(rule => {
            return rule.type !== item.type || rule.alerts !== item.alerts
        });
    }

    clickNewRule() {
        if(this.selectedPriorityRule == undefined || this.selectedPriorityRule == ""){
            Swal.fire({
                icon: 'warning',
                showConfirmButton: true,
                title: `Valor Obligatorio`,
                text: `Por favor, seleccione un tipo de condición`,
                showCancelButton: false,
                confirmButtonColor: '#3085d6',
                confirmButtonText: $localize`:@@AddFiltersWarningButton:Entendido`
            });
            return;
        }
        let buttonNext: any = document.getElementById('nextGlobalIndicatorButton');
        this.newRule = true;
        buttonNext.innerHTML = `<span class="p-button-icon p-button-icon-left fa fa-save" aria-hidden="true"></span><span class="p-button-label">Guardar Condición</span>`;
    }

    clickBackGlobalFilterButton() {
        let buttonNext: any = document.getElementById('nextGlobalIndicatorButton');
        if (this.newRule) {
            Swal.fire({
                icon: 'warning',
                showConfirmButton: true,
                showCancelButton: true,
                title: `Condición sin guardar`,
                text: `Si vuelve hacia atrás, la condición actual no se guardará, ¿está seguro?`,
                confirmButtonColor: '#3085d6',
                confirmButtonText: $localize`:@@AddFiltersWarningButton: Continuar`
            }).then((result) => {
                if (result.isConfirmed) {
                    this.newRule = false;
                    this.selectedPriorityRule = null;
                    this.value = null;
                    this.operand = null;
                    this.selectedPanel = null;
                    this.alerts = [];
                }
              });
        } else {
            this.step -= 1;
        }
        buttonNext.innerHTML = `<span class="p-button-icon p-button-icon-left fa fa-arrow-right" aria-hidden="true"></span><span class="p-button-label">Siguiente</span>`;
    }

    clickGlobalFilterButton() {
        let buttonNext: any = document.getElementById('nextGlobalIndicatorButton');
        // Si no hemos llegado al paso final, se aumenta en 1
        if (this.step < 2) {
            this.step += 1;
            buttonNext.innerHTML = `<span class="p-button-icon p-button-icon-left fa fa-arrow-right" aria-hidden="true"></span><span class="p-button-label">Siguiente</span>`;
            if (this.step == 2 && !this.newRule) {
                buttonNext.innerHTML = `<span class="p-button-icon p-button-icon-left fa fa-save" aria-hidden="true"></span><span class="p-button-label">Terminar y Guardar</span>`;
            }
            if (this.step == 2 && this.newRule) {
                this.conditionLabel = this.getConditionLabelHTML(this.alerts);
                this.newRule = false;
                buttonNext.innerHTML = `<span class="p-button-icon p-button-icon-left fa fa-save" aria-hidden="true"></span><span class="p-button-label">Terminar y Guardar</span>`;
            }
            return;
        }

        // Guardar la condición y regresar a las opciones de nueva condicion
        if(this.step == 2 && this.newRule){
            // Si la condición está vacía -- mensaje 
            if(this.alerts.length == 0){
                Swal.fire({
                    icon: 'warning',
                    showConfirmButton: true,
                    title: `Valor Obligatorio`,
                    text: `Por favor, defina al menos 1 condición antes de guardar`,
                    showCancelButton: false,
                    confirmButtonColor: '#3085d6',
                    confirmButtonText: $localize`:@@AddFiltersWarningButton:Entendido`
                });
                return;
            }
            this.conditionRuleList.push({type: this.selectedPriorityRule, alerts: this.alerts});
            this.selectedPriorityRule = null;
            this.alerts = [];
            this.newRule = false;
            buttonNext.innerHTML = `<span class="p-button-icon p-button-icon-left fa fa-save" aria-hidden="true"></span><span class="p-button-label">Terminar y Guardar</span>`;
            return;
        }

        // Construir el objeto con todos los parametros seleccionados, y Persistir datos servidor
        // creando el panel correspondiente
        if(this.step == 2 && !this.newRule){
            let i = 0;
            this.conditionRuleList = this.conditionRuleList.map(elem => {
                let alerts = elem.alerts;
                let alertsObj = [];
                alerts.forEach(alert => {
                    alertsObj.push({value: alert.value, operand: alert.operand, color: alert.color, type: alert.type, panelId: alert.panelId == undefined ? alert.panel.id : alert.panelId});
                });
                let obj = { type: elem.type, alerts: alertsObj};
                i++;
                return obj;
            });
        }


        /*if (this.panelstoFilter.length === 0 || !this.targetTable || !this.targetCol) {
            return this.alertService.addWarning($localize`:@@mandatoryFields:Recuerde rellenar los campos obligatorios`);
        }*/

        let response = {
            isGlobalIndicator: true,
            conditionRule : this.conditionRuleList,
            conditionStyles: this.conditionStyles
        };
        this.onClose(FluxoDialogCloseEvent.NEW, response);
    }

    closeDialog() {
        this.onClose(FluxoDialogCloseEvent.NONE);
    }

    onClose(event: FluxoDialogCloseEvent, response?: any): void {
        return this.controller.close(event, response);
    }

    private getConditionLabelHTML(alerts: any){
        let conditionLabel = "";
        let lastPanel = null;
        let isFirst = false;
        let panelNum = 0;
        
        alerts.forEach(element => {
            if (lastPanel != element.panel) {
                isFirst = true;
                lastPanel = element.panel;
                panelNum++;
                if (conditionLabel.length == 0)
                    conditionLabel = `<strong>Panel ${lastPanel.title}:</strong><br>`;
                else
                    conditionLabel += `<br><strong>Panel ${lastPanel.title}:</strong><br>`;
            }

            if (isFirst && panelNum == 1) {
                conditionLabel += `Si KPI es ${element.type == 'and' ? 'Y' : element.type == 'or' ? 'O' : ''} ${element.operand} ${element.value}`;
                isFirst = false;
            } else {
                conditionLabel += ` ${element.type == 'and' ? 'Y' : element.type == 'or' ? 'O' : ''} el KPI es ${element.operand} ${element.value}`;
            }
        });
        return conditionLabel;
    }

    private getConditionLabel(alerts: any){
        let conditionLabel = "";
        let lastPanel = null;
        let isFirst = false;
        let panelNum = 0;
        let conditionNum = 0;
        let panelObj = undefined;
        alerts.forEach(element => {
            if (lastPanel != (element.panel || element.panelId)) { // Si el objeto esta guardado se mira el id, si se está creando se mira el objeto y su referencia
                isFirst = true;
                lastPanel = (element.panelId == undefined ? element.panel.id : element.panelId);
                panelObj = this.panels.find(panel => { return panel.id == lastPanel});
                if(panelObj != undefined){ // Si el panel se ha borrado, no muestra la condición
                    panelNum++;
                    conditionNum = 0;
                    if (conditionLabel.length == 0)
                        conditionLabel = `Panel ${panelObj.title}: `;
                    else
                        conditionLabel += ` ${element.type == 'and' ? 'Y' : element.type == 'or' ? 'O' : ''} Panel ${panelObj.title}: `;
                } 
            }

            if(panelObj != undefined){
                conditionNum++;
                if (isFirst && panelNum == 1) {
                    conditionLabel += `Si KPI es ${element.type == 'and' ? 'Y' : element.type == 'or' ? 'O' : ''} ${element.operand} ${element.value}`;
                    isFirst = false;
                } else {
                    conditionLabel += ` ${conditionNum != 1 ? 'O' : ''} el KPI es ${element.operand} ${element.value}`;
                }
            }
        });
        return conditionLabel;
    }
}
