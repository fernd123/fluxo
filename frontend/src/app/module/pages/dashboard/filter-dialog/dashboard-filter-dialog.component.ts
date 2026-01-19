import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
    GlobalFiltersService,
    AlertService,
    DashboardService,
    FileUtiles,
    QueryBuilderService
} from '@fluxo/services/service.index';
import { FluxoDialog, FluxoDialogCloseEvent, FluxoDialogAbstract, FluxoDatePickerComponent } from '@fluxo/shared/components/shared-components.index';
import { Observable, Subject } from 'rxjs';
import { DataService } from './../../../../services/create-filter.service';

@Component({
    selector: 'dashboard-filter-dialog',
    templateUrl: './dashboard-filter-dialog.component.html',
    styleUrls: ['../dashboard.component.css']
})

export class DashboardFilterDialogComponent extends FluxoDialogAbstract {


    @ViewChild('myCalendar', { static: false }) datePicker: FluxoDatePickerComponent;

    public dialog: FluxoDialog;
    public dashboard: any;

    public panelsToDisplay: Array<{ title, id, active, avaliable }>;
    public panelstoFilter: Array<{ title, id, active, avaliable }>;

    // Dialog  vars
    public targetCols: any[] = [];
    public targetTables: any[] = [];
    public targetValues: any = [];
    public targetOptions: any = [];
    public targetCol: any;
    public targetTable: any;
    public selectedOptions: any = [];
    public selectedValues: any = [];
    public applyToAll: boolean = true;
    public switchChecked: boolean = false;
    public aplicarATodo: boolean = false;
    public dashboardId: string;

    public rangeDates: Date[];
    public selectedRange: string = null;

    // Global filters vars
    public filtersList: Array<{ table, column, panelList, data, selectedItems, selectedRange, id, isGlobal, applyToAll, nameFilter, selectedOptions }> = [];

    public nombreFiltro: string = "";

    //strings
    public header1: string = $localize`:@@aplyToAllPanelsH5:¿Aplica a todos los paneles?`;
    public header2: string = $localize`:@@panelsToAplyH5:Paneles para los que aplica el filtro`;
    public header3: string = $localize`:@@filterForH5: Filtrar por`;
    public greendot: string = $localize`:@@greendot:Paneles filtrados`;
    public reddot: string = $localize`:@@reddot:Paneles no relacionados`;
    public unselecteddot: string = $localize`:@@unselecteddot:Paneles no filtrados`;

    constructor(private globalFiltersService: GlobalFiltersService,
        public dataService: DataService,
        private route: ActivatedRoute,
        private dashboardService: DashboardService,
        private queryBuilderService: QueryBuilderService,
        private fileUtils: FileUtiles,
        private alertService: AlertService) {
        super();


        this.dialog = new FluxoDialog({
            show: () => this.onShow(),
            hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
            title: $localize`:@@DashboardFilters:FILTROS DEL INFORME`,
        });
        this.dialog.style = { width: '70%' };


    }

    ngOnInit() {
        this.route.paramMap.subscribe(
            params => {
                this.dashboardId = params.get('id');
            });
    }

    onShow() {
        this.dashboard = this.controller.params;
        this.selectPanelToFilter(this.dashboard.panels.filter(p => p.content)[0]);
    }


    selectPanelToFilter(panel) {
        const newPanel = this.dashboard.panels.find(p => p.id === panel.id);
        const panels = this.globalFiltersService.panelsToDisplay(this.dashboard.dataSource.model.tables, this.dashboard.panels, newPanel);
        const sortByTittle = (a, b) => {
            if (a.title < b.title) { return -1; }
            if (a.title > b.title) { return 1; }
            return 0;
        };
        this.panelsToDisplay = panels.sort(sortByTittle);
        this.panelstoFilter = this.panelsToDisplay.filter(p => p.avaliable === true);
        this.applyToAll = !(this.panelsToDisplay.length === this.panelstoFilter.length); // Filter can only apply to all panels if all panels are in display list
        this.setTablesAndColumnsToFilter();
    }

    setTablesAndColumnsToFilter() {
        const tables = [];
        let notVisibleTables = [];
        this.targetTables = [];

        notVisibleTables = this.dashboard.dataSource.model.tables.filter(t => t.visible === false).map(t => t.table_name);
        this.panelstoFilter.forEach(panel => {
            const tmpPanel = this.dashboard.panels.find(p => p.id === panel.id);
            tmpPanel.content.query.query.fields.forEach(field => {
                if (!tables.includes(field.table_id)) {
                    tables.push(field.table_id);
                }
            });
        });

        const fMap = this.globalFiltersService.relatedTables(tables, this.dashboard.dataSource.model.tables);
        fMap.forEach((value: any, key: string) => {
            if (!notVisibleTables.includes(key)) {
                this.targetTables.push({ label: value.display_name.default, value: key });
            }
        });

        this.targetTables = this.targetTables.slice();
        this.targetTables.sort((a, b) => a.value < b.value ? -1 : a.value > b.value ? 1 : 0);
    }

    addPanelToFilter(panel) {
        if (panel.avaliable === false) {
            this.selectPanelToFilter(panel);
        } else if (panel.active === true) {
            panel.active = false;
            this.panelstoFilter = this.panelstoFilter.filter(p => p.id !== panel.id);
        } else {
            panel.active = true;
            this.panelstoFilter.push(panel);
        }
    }

    getColumnsByTable() {
        this.targetCols = [];
        const table = this.dashboard.dataSource.model.tables.filter(t => t.display_name.default === this.targetTable.label);

        table[0].columns.filter(col => col.visible === true).forEach(col => {
            this.targetCols.push({ label: col.display_name.default, value: col });
        });

        this.targetCols = this.targetCols.slice();
        this.targetCols.sort((a, b) => a.value < b.value ? -1 : a.value > b.value ? 1 : 0);
    }

    getDashboard(): Observable<any> {
        var subject = new Subject<any>();
        this.dashboardService.getDashboard(this.dashboardId).subscribe(data => {
            subject.next(data);
        },
            err => {
                return false;
                console.log("error", err);
                this.alertService.addError(err);
            });
        return subject.asObservable();
    }

    saveGlobalFilter() {
        //Check if panel have this filter yet
        this.getDashboard().subscribe(data => {
            let encontrado = false;
            this.panelstoFilter.forEach(panel => {
                data.dashboard.config.filters.forEach(filter => {
                    if (filter.column.label == this.targetCol.label) {
                        filter.panelList.forEach(pan => {
                            if (pan == panel.id) {
                                encontrado = true;
                            };
                        })

                    }
                })
            })
            if (encontrado) return this.alertService.addWarning($localize`:@@mandatoryFields:Ya existe este filtro para uno de los paneles seleccionados`);
            else {
                if (this.panelstoFilter.length === 0 || !this.targetTable || !this.targetCol) {
                    return this.alertService.addWarning($localize`:@@mandatoryFields:Recuerde rellenar los campos obligatorios`);
                }
                if (this.selectedOptions.length == 0) {
                    this.selectedOptions = this.targetOptions;
                }
                if (this.switchChecked == true) {
                    this.filtersList.push({
                        table: this.targetTable, column: this.targetCol,
                        panelList: this.panelstoFilter.map(p => p.id),
                        data: null,
                        selectedItems: this.selectedValues,
                        selectedRange: this.selectedRange,
                        id: this.fileUtils.generateUUID(),
                        isGlobal: this.switchChecked,
                        applyToAll: this.applyToAll,
                        nameFilter: this.nombreFiltro.trim() == "" ? this.targetCol.label : this.nombreFiltro.trim(),
                        selectedOptions: this.selectedOptions
                    });
                    const response = {
                        filterList: this.filtersList[this.filtersList.length - 1],
                        targetTable: this.targetTable.value
                    };
                    this.onClose(FluxoDialogCloseEvent.NEW, response);
                }
                else {

                    this.panelstoFilter.forEach(el => {
                        this.filtersList.push({
                            table: this.targetTable, column: this.targetCol,
                            panelList: [el.id],
                            data: null,
                            selectedItems: this.selectedValues,
                            selectedRange: this.selectedRange,
                            id: this.fileUtils.generateUUID(),
                            isGlobal: this.switchChecked,
                            applyToAll: this.applyToAll,
                            nameFilter: this.nombreFiltro.trim() == "" ? this.targetCol.label : this.nombreFiltro.trim(),
                            selectedOptions: this.selectedOptions
                        });
                        const response = {
                            filterList: this.filtersList[this.filtersList.length - 1],
                            targetTable: this.targetTable.value
                        };
                        this.onClose(FluxoDialogCloseEvent.NEW, response);
                    })
                }
            }
        });

    }

    loadGlobalFiltersData() {
        const params = {
            table: this.targetTable.value,
            dataSource: this.dashboard.dataSource._id,
            dashboard: this.dashboard.id,
            panel: '',
            filters: []
        };
        this.dashboardService.executeQuery(
            this.queryBuilderService.normalQuery([this.targetCol.value], params)
        ).subscribe(
            res => this.targetOptions = res[1].filter(item => !!item[0]).map(item => ({ label: item[0], value: item[0] })),
            err => this.alertService.addError(err)
        );
    }
    loadDefaultValues() {
        this.targetValues = [];
        this.selectedOptions.forEach(option => this.targetValues.push({ label: option, value: option }));

    }

    processPickerEvent(event) {
        if (event.dates) {
            const dtf = new Intl.DateTimeFormat('en', { year: 'numeric', month: '2-digit', day: '2-digit' });
            if (!event.dates[1]) {
                event.dates[1] = event.dates[0];
            }

            let stringRange = [event.dates[0], event.dates[1]]
                .map(date => {
                    let [{ value: mo }, , { value: da }, , { value: ye }] = dtf.formatToParts(date);
                    return `${ye}-${mo}-${da}`
                });

            this.selectedValues = stringRange;
            this.selectedRange = event.range;
        }
    }

    confirmDisabled() {
        if (this.datePicker) {
            return this.targetCol && this.targetCol.value.column_type === 'date' && this.datePicker.active;
        }
        else return false;
    }

    applyToAllCheck() {
        return this.applyToAll;
    }



    resetSelectedValues() {
        this.selectedValues = [];
    }

    closeDialog() {
        this.onClose(FluxoDialogCloseEvent.NONE);
    }

    onClose(event: FluxoDialogCloseEvent, response?: any): void {
        return this.controller.close(event, response);
    }

}
