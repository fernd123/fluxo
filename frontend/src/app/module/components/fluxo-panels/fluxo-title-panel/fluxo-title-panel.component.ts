import { DashboardService } from '../../../../services/api/dashboard.service';
import { Component, OnInit, Input, Output, EventEmitter, ViewEncapsulation } from "@angular/core";
import { InjectFluxoPanel, FluxoTitlePanel } from '@fluxo/models/model.index';
import { FluxoContextMenu, FluxoContextMenuItem, FluxoDialogCloseEvent, FluxoDialogController } from '@fluxo/shared/components/shared-components.index';
import { DomSanitizer } from '@angular/platform-browser'
import { SafeHtmlPipe } from './htmlSanitizer.pipe'
import { SafeUrlPipe } from './urlSanitizer.pipe'
import * as _ from 'lodash';
import { GlobalIndicatorService } from '@fluxo/services/service.index';

@Component({
    selector: 'fluxo-title-panel',
    templateUrl: './fluxo-title-panel.component.html',
    styleUrls: ['./fluxo-title-panel.component.css'],
    encapsulation: ViewEncapsulation.None
})

export class FluxoTitlePanelComponent implements OnInit {
    @Input() panel: FluxoTitlePanel; // El propio panel
    @Input() inject: InjectFluxoPanel;
    @Input() panels: any; // Listado de todos los paneles
    @Output() remove: EventEmitter<any> = new EventEmitter();

    titleClick: boolean = false;
    contextMenu: FluxoContextMenu;
    editTittleController: FluxoDialogController;
    globalIndicatorController: FluxoDialogController;

    display: any = {
        editMode: true
    }
    public htmlPipe: SafeHtmlPipe
    public urlPipe: SafeUrlPipe
    constructor(public sanitized: DomSanitizer,
        public dashboardService: DashboardService,
        public globalIndicatorService: GlobalIndicatorService) { }


    ngOnInit(): void {
        this.initContextMenu()
        this.setEditMode();

        // Nos suscribimos a la variable que indica que el indicador global se recalcule
        if (this.panel.isGlobalIndicator) {
            this.panel.title = '';
            this.globalIndicatorService.reloadGlobalIndicatorEmitter.subscribe((refresh) => {
                if (refresh) {
                    // Volvemos a dejar la variable a false
                    this.panel.conditionRule = this.globalIndicatorService.panelReloadGlobalIndicator.conditionRule;
                    this.panel.conditionStyles = this.globalIndicatorService.panelReloadGlobalIndicator.conditionStyles;
                    this.globalIndicatorService.reloadGlobalIndicator = false;
                    this.globalIndicatorService.reloadGlobalIndicatorEmitter.next(this.globalIndicatorService.reloadGlobalIndicator);
                    this.globalIndicatorService.panelReloadGlobalIndicator =null;
                    this.globalIndicatorService.panelReloadGlobalIndicatorEmitter.next(this.globalIndicatorService.panelReloadGlobalIndicator);
                    this.refreshGlobalIndicator();
                }
            });
        }
        this.refreshGlobalIndicator();
    }

    setTitle(): void {
        this.titleClick = !this.titleClick;

        this.dashboardService._notSaved.next(true);
        if (this.titleClick) {

        }
    }

    setEditMode(): void {
        const user = sessionStorage.getItem('user');
        const userName = JSON.parse(user).name;
        this.display.editMode = (userName !== 'fluxoanonim' && !this.inject.isObserver);
    }

    initContextMenu(): void {
        this.contextMenu = new FluxoContextMenu({
            header: $localize`:@@panelOptions0:OPCIONES DEL PANEL`,
            contextMenuItems: [
                new FluxoContextMenuItem({
                    label: $localize`:@@panelOptions4:Eliminar panel`,
                    icon: 'fa fa-trash',
                    command: () => {
                        this.contextMenu.hideContextMenu();
                        this.removePanel();
                    }
                }),
                new FluxoContextMenuItem({
                    label: $localize`:@@panelOptions2:Editar opciones del panel`,
                    icon: 'mdi mdi-wrench',
                    command: () => {
                        this.contextMenu.hideContextMenu();
                        
                        const params = {
                            panels: this.panels,
                            globalPanel: this.panel
                        };

                        if(this.panel.isGlobalIndicator){
                            this.globalIndicatorController = new FluxoDialogController({
                                params: params,
                                close: (event, response) => {
                                    if (response!=undefined) {
                                        // FER: indicamos que se refresque el panel global (si existe). reloadGlobalIndicatorEmitter
                                        this.globalIndicatorService.panelReloadGlobalIndicator = response;
                                        this.globalIndicatorService.panelReloadGlobalIndicatorEmitter.next(this.globalIndicatorService.panelReloadGlobalIndicator);
                                        this.globalIndicatorService.reloadGlobalIndicator = true;
                                        this.globalIndicatorService.reloadGlobalIndicatorEmitter.next(this.globalIndicatorService.reloadGlobalIndicator);
                                        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {
                                            this.panel.title = response.title;
                                            this.dashboardService._notSaved.next(true);
                                        }
                                    }
                                        this.globalIndicatorController = null;
                                    
                                }
                            });
                        }else{
                            this.editTittleController = new FluxoDialogController({
                                params: { title: this.panel.title },
                                close: (event, response) => {
                                    if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {
                                        
                                        this.panel.title = response.title;
                                        this.dashboardService._notSaved.next(true);
                                    }
                                    this.editTittleController = null;
                                }
                            });
                        }
                    }
                })
            ]
        });
    }

    removePanel(): void {
        this.remove.emit(this.panel.id);
    }

    /**
     * FER: comprobar si es un panel global, hacer algo mejor lo del timeout.. cuando todos los paneles esten cargados entonces que 
       se ponga a calcular el titulo
     */
    private refreshGlobalIndicator() {
        let me = this;

        // El timeout es algo rapido hecho para que de tiempo a hacer todos los calculos en el backend, hay que mejorarlo
        setTimeout(() => {
            // Por defecto se pone el texto y el color del panel
            let indicatorPanel = document.getElementsByClassName('fluxo-title-panel')[0].parentElement.parentElement.parentElement.parentElement.style;
            me.panel.title = '<p>Indicador Global</p><p><br></p><h1 style="color: var(--panel-font-color); font-weight: bold;font-size: 3rem;">Sin observaciones relevantes</h1>';
            indicatorPanel.backgroundColor = "var(--panel-color)";
            
            // Si el panel es global, se calcula que se cumpla alguna de las condiciones definidas
            if (me.panel.isGlobalIndicator) {
                // Los atributos del panel global
                let conditionRuleList = me.panel.conditionRule;
                let conditionRuleStyle = me.panel.conditionStyles;
                // Recorremos las condiciones creadas para ver si se cumple
                conditionRuleList.forEach(rule => {
                    let alerts = rule.alerts;
                    let type = rule.type.value;
                    let seCumpleCondicion = true;
                    let color = conditionRuleStyle[type].color;
                    let text = conditionRuleStyle[type].text;
                    
                    alerts.forEach(alert => {
                        let alertValue = alert.value;
                        let operand = alert.operand;
                        let panelLastValue = null;
                        if(sessionStorage[alert.panelId] != undefined) {
                            panelLastValue = sessionStorage[alert.panelId];
                        }else{
                            panelLastValue = sessionStorage[alert.panel.id];
                        }
                        
                        // panelId
                        let val = panelLastValue;
                        // Esto lo hago porque si no es un KPI, el valor viene devuelto por el eje X
                        try {
                            let valSplit = panelLastValue.split(',')[1];
                            if (valSplit != undefined)
                                val = valSplit;
                        } catch (ex) {

                        }

                        // seCumpleCondicion siempre tiene que ser true para que se apliquen los estilos
                        switch (operand) {
                            case "<":
                                if (val < alertValue) {
                                    seCumpleCondicion = seCumpleCondicion && true;
                                } else {
                                    seCumpleCondicion = false;
                                }
                                break;
                            case "=":
                                if (alertValue == val) {
                                    seCumpleCondicion = seCumpleCondicion && true;
                                } else {
                                    seCumpleCondicion = false;
                                }
                                break;
                            case ">":
                                if (val > alertValue) {
                                    seCumpleCondicion = seCumpleCondicion && true;
                                } else {
                                    seCumpleCondicion = false;
                                }
                                break;
                        }
                    });

                    if (seCumpleCondicion) {
                        me.panel.title = `<p>Indicador Global</p><p><br></p><h1 style="font-weight: bold;font-size: 3rem;">${text}</h1>`;
                        indicatorPanel.background = color;
                    }
                });
            }
        }, 1000);

    }
}