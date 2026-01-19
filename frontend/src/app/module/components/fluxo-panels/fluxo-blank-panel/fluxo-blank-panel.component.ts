import { GroupService } from '../../../../services/api/group.service';
import { LinkedDashboardProps } from '@fluxo/components/fluxo-panels/fluxo-blank-panel/link-dashboards/link-dashboard-props';
import { TableConfig } from './panel-charts/chart-configuration-models/table-config';
import { PanelChartComponent } from './panel-charts/panel-chart.component';
import { Component, Input, OnInit, ViewChild, Output, EventEmitter, QueryList, ViewChildren } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CdkDragDrop, moveItemInArray, transferArrayItem, CdkDrag } from '@angular/cdk/drag-drop';
import { Column, FluxoPanel, InjectFluxoPanel } from '@fluxo/models/model.index';
import {
    DashboardService, ChartUtilsService, AlertService,
    SpinnerService, FileUtiles, FluxoChartType,
    FilterType, QueryBuilderService, OrdenationType
} from '@fluxo/services/service.index';
import {
    FluxoPageDialogComponent, FluxoDialogController, FluxoContextMenu, FluxoDialogCloseEvent
} from '@fluxo/shared/components/shared-components.index';
import { FluxoChartComponent } from '@fluxo/components/component.index';
import { PanelChart } from './panel-charts/panel-chart';
import * as _ from 'lodash';
import { ChartConfig } from './panel-charts/chart-configuration-models/chart-config';
import { ChartJsConfig } from './panel-charts/chart-configuration-models/chart-js-config';
import { FluxoInputText } from '@fluxo/shared/components/fluxo-input/fluxo-input-text';

/** Panel utils  */
import { PanelOptions } from './panel-utils/panel-menu-options';
import { TableUtils } from './panel-utils/tables-utils';
import { QueryUtils } from './panel-utils/query-utils';
import { EbpUtils } from './panel-utils/ebp-utils';
import { ChartsConfigUtils } from './panel-utils/charts-config-utils';
import { PanelInteractionUtils } from './panel-utils/panel-interaction-utils';
import { THIS_EXPR } from '@angular/compiler/src/output/output_ast';
import Swal from 'sweetalert2';
import { DataService } from '../../../../services/remove-filter.service';
import { Subscription } from 'rxjs';


@Component({
    selector: 'fluxo-blank-panel',
    templateUrl: './fluxo-blank-panel.component.html',
    styleUrls: []
})
export class FluxoBlankPanelComponent implements OnInit {

    @ViewChild('pdialog', { static: false }) pdialog: FluxoPageDialogComponent;
    @ViewChild('fluxoChart', { static: false }) fluxoChart: FluxoChartComponent;
    @ViewChild(PanelChartComponent, { static: false }) panelChart: PanelChartComponent;
    @ViewChild('panelChartComponentPreview', { static: false }) panelChartPreview: PanelChartComponent;
    @ViewChild('op', { static: false }) op: any;
    @ViewChildren(FluxoBlankPanelComponent) fluxoPanels: QueryList<FluxoBlankPanelComponent>;
    private fluxoPanelsSubscription: Subscription;




    @Input() panel: FluxoPanel;
    @Input() inject: InjectFluxoPanel;
    @Output() remove: EventEmitter<any> = new EventEmitter();
    @Output() create: EventEmitter<any> = new EventEmitter();

    /** propietats que s'injecten al dialog amb les propietats específiques de cada gràfic. */
    public configController: FluxoDialogController;
    public filterController: FluxoDialogController;
    public chartController: FluxoDialogController;
    public tableController: FluxoDialogController;
    public alertController: FluxoDialogController;
    public cumsumAlertController: FluxoDialogController;
    public mapController: FluxoDialogController;
    public kpiController: FluxoDialogController;
    public sankeyController: FluxoDialogController;
    public treeMapController: FluxoDialogController;
    public funnelController: FluxoDialogController;
    public linkDashboardController: FluxoDialogController;
    public scatterPlotController: FluxoDialogController;
    public knobController: FluxoDialogController;
    public sunburstController: FluxoDialogController;
    public contextMenu: FluxoContextMenu;
    public lodash: any = _;


    public inputs: any = {};

    /**Dashbard emitter */
    // public actualSize : {litle:boolean, medium:boolean}

    /** Page variables */
    public title: string = 'Blank Panel';
    // Display variables
    public display_v = {
        page_dialog: false, // page dialog
        saved_panel: false, // saved panel
        btnSave: false, // button guardar
        aggreg_dialog: false, // aggregation dialog
        calendar: false, // calendars inputs
        between: false, // between inputs
        filterValue: true,
        filterButton: true,
        minispinner: false, // mini spinner panel
        responsive: false, // responsive option
        chart: '', // Change between chart or table
        disablePreview: true,
        disableQueryInfo: true,
        notSaved: false,
        minispinnerSQL: false
    };

    public index: number;
    public description: string;
    public chartForm: FormGroup;
    public userSelectedTable: string;

    /**Strings */
    public editQuery: string = $localize`:@@EditQuery:EDITAR CONSULTA`;
    public editSQLQuery: string = $localize`:@@EditSQLQuery:EDITAR CONSULTA SQL`;

    public limitRowsInfo: string = $localize`:@@limitRowsInfo:Establece un Top n para la consulta`;
    public draggFields: string = $localize`:@@dragFields:Arrastre aquí los atributos que quiera ver en su panel`;
    public draggFilters: string = $localize`:@@draggFilters:Arrastre aquí los atributos sobre los que quiera filtrar`;
    public ptooltipSQLmode: string = $localize`:@@sqlTooltip:Al cambiar de modo perderás la configuración de la consulta actual`;
    public ptooltipViewQuery: string = $localize`:@@ptooltipViewQuery:Ver consulta SQL`

    /** Query Variables */
    public tables: any[] = [];
    public tablesToShow: any[] = [];
    public columns: any[] = [];
    public aggregationsTypes: any[] = [];
    public filtredColumns: Column[] = [];
    public ordenationTypes: OrdenationType[];
    public currentQuery: any[] = [];
    public currentSQLQuery: string = '';
    public queryLimit: number;

    public modeSQL: boolean;
    public noSql: boolean;
    public sqlOriginTables: {}[];
    public sqlOriginTable: any;

    /** Chart Variables */
    public chartTypes: FluxoChartType[]; // All posible chartTypes
    public chartData: any[] = [];  // Data for Charts
    public chartLabels: string[] = []; // Labels for Charts
    public graficos: any = {}; // Inject for Charts
    public filterTypes: FilterType[];
    public selectedFilters: any[] = [];
    public globalFilters: any[] = [];
    public filterValue: any = {};

    public color: any = { r: 255, g: 0, b: 0.3 };

    /*Deep copies for panel and color configuration to recover panel when edit changes are cancelled*/
    public panelDeepCopy: any = {};
    public colorsDeepCopy: any = {};

    public queryFromServer: string = '';


    /**panel chart component configuration */
    public panelChartConfig: PanelChart = new PanelChart();

    // Filtros individuales
    public applyToAllfilter: { present: boolean, refferenceTable: string, id: string };
    public filtersList: Array<any> = [];
    public datePickerConfigs: {} = {};
    @Input() filters: Array<any> = [];


    constructor(
        public queryBuilder: QueryBuilderService,
        public fileUtiles: FileUtiles,
        private formBuilder: FormBuilder,
        public dashboardService: DashboardService,
        public chartUtils: ChartUtilsService,
        public alertService: AlertService,
        public spinnerService: SpinnerService,
        public groupService: GroupService,
        public dataService: DataService
    ) {
        this.initializeBlankPanelUtils();
        this.initializeInputs();
    }

    ngOnInit(): void {
        console.log("Filters", this.filters);

        this.index = 0;
        this.modeSQL = false;
        this.noSql = false;
        this.setTablesData();

        /**If panel comes from server */
        if (this.panel.content) {

            const query = this.panel.content.query;

            if (query.query.modeSQL) {
                this.modeSQL = true;
                this.currentSQLQuery = query.query.SQLexpression;
                this.sqlOriginTable = this.tables.filter(t => t.table_name === query.query.fields[0].table_id)
                    .map(table => {
                        return { label: table.display_name.default, value: table.table_name }
                    })[0];
            }

            this.loadChartsData(this.panel.content);
        }

        this.dashboardService.notSaved.subscribe(
            (data) => this.display_v.notSaved = data,
            (err) => this.alertService.addError(err)
        );

        this.contextMenu = new FluxoContextMenu({
            header: $localize`:@@panelOptions0:OPCIONES DEL PANEL`,
            contextMenuItems: PanelOptions.generateMenu(this)
        });
    }

    getEditMode() {
        const user = sessionStorage.getItem('user');
        const userName = JSON.parse(user).name;
        return (userName !== 'fluxoanonim' && !this.inject.isObserver);
    }

    private initializeBlankPanelUtils(): void {

        this.chartForm = this.formBuilder.group({ chart: [null, Validators.required] });

        this.chartTypes = this.chartUtils.chartTypes; // Loading all disponibles chart type from a chartUtilService

        this.filterTypes = this.chartUtils.filterTypes;

        this.ordenationTypes = this.chartUtils.ordenationTypes;
    }

    private initializeInputs(): void {
        this.inputs = {
            findTable: new FluxoInputText({
                name: 'find_table',
                divClass: 'p-input-icon-left input-icons',
                inputClass: 'input-field',
                icon: 'fa fa-search',
                onKeyUp: (event) => this.onTableInputKey(event)
            }),
            findColumn: new FluxoInputText({
                name: 'find_column',
                divClass: 'p-input-icon-left input-icons',
                inputClass: 'input-field',
                icon: 'fa fa-search',
                onKeyUp: (event) => this.onColumnInputKey(event)
            })
        };
    }

    /**
     * Merge dashboard and panel filters
     * @param localFilters panel filters
     * @param globalFilters  dashboard filters
     * @return  merged filters
     */
    mergeFilters(localFilters: any[], globalFilters: any[]) {
        const out = localFilters.filter(f => f.isGlobal === false);
        globalFilters.forEach(f => out.push(f));
        return out;
    }

    // Filtro el filtro individual
    public applyGlobalFilter(filter): void {
        const newFilter = this.formatFilter(filter);
        filter.panelList
            .map(id => this.fluxoPanels.toArray().find(p => p.panel.id === id))
            .forEach((panel) => {
                this.setGlobalFilter(newFilter);
            });
    }

    private formatFilter(filter): any {

        const isDate = filter.column.value.column_type === 'date';
        const year_length = 4;
        const year_month_length = 7;

        if (isDate && filter.selectedItems[0] && !filter.selectedItems[1]) {
            const year = filter.selectedItems[0];
            if (filter.selectedItems[0].length === year_length) {
                filter.selectedItems[0] = `${year}-01-01`;
                filter.selectedItems[1] = `${year}-12-31`;
            }
            else if (filter.selectedItems[0].length === year_month_length) {
                const year_month = filter.selectedItems[0];
                const year = parseInt(year_month.slice(0, 5))
                const month = parseInt(year_month.slice(5, 7));
                let days = new Date(year, month, 0).getDate();
                let daysstr = days < 10 ? `0${days}` : `${days}`
                filter.selectedItems[0] = `${year_month}-01`;
                filter.selectedItems[1] = `${year_month}-${daysstr}`;
            } else {
                filter.selectedItems[1] = filter.selectedItems[0]
            }
        }

        const formatedFilter = {
            filter_id: filter.id,
            filter_table: filter.table.value,
            filter_column: filter.column.value.column_name,
            filter_type: isDate ? 'between' : 'in',
            filter_elements: isDate ?
                [
                    { value1: filter.selectedItems[0] ? [filter.selectedItems[0]] : [] },
                    { value2: filter.selectedItems[1] ? [filter.selectedItems[1]] : [] }
                ]
                : [{ value1: filter.selectedItems }],
            isGlobal: true,
            applyToAll: filter.applyToAll
        }

        return formatedFilter;
    }



    // Borra los filtros individuales
    public deleteDashboard(filter): void {
        let text = $localize`:@@deleteDashboardWarning: Estás a punto de borrar el filtro: `;
        Swal.fire({
            title: $localize`:@@Sure:¿Estás seguro?`,
            text: `${text} ${filter.nameFilter}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: $localize`:@@ConfirmDeleteModel:Si, ¡Eliminalo!`,
            cancelButtonText: $localize`:@@DeleteGroupCancel:Cancelar`
        }).then(borrado => {
            if (borrado.value) {
                this.removeGlobalFilter(filter);
            }
        });
    }

    public removeGlobalFilter(filter: any): void {
        this.dataService.testVariable = filter;
        this.dataService.idFilterRemove.next(filter);
    }



    public setTablesData = () => {
        // FER INFLUX
        if (this.inject.dataSource.model.tables == null) {
            this.modeSQL = true;
            this.noSql = true;
            return;
        }
        const tables = TableUtils.getTablesData(this.inject.dataSource.model.tables, this.inject.applyToAllfilter);
        this.tables = _.cloneDeep(tables.allTables);
        this.tablesToShow = _.cloneDeep(tables.tablesToShow);
        this.sqlOriginTables = _.cloneDeep(tables.sqlOriginTables);
    }

    /**
     * reLoad tables from model (called from dashboard component)
     */
    public reloadTablesData() {
        this.setTablesData();
    }

    /**
     * Runs a query and sets global config for this panel
     * @param panelContent panel content to build query .
     */
    async loadChartsData(panelContent: any) {
        if (this.panel.content) {
            this.display_v.minispinner = true;
            try {
                const response = await QueryUtils.switchAndRun(this, panelContent.query);
                this.chartLabels = this.chartUtils.uniqueLabels(response[0]);
                this.chartData = response[1];
                sessionStorage.setItem(this.panel.id, this.chartData[this.chartData.length - 1]); // Guardamos el ultimo resultado en resultado en memoria para calcular el indicador global
                this.buildGlobalconfiguration(panelContent);
            } catch (err) {
                this.alertService.addError(err);
                this.display_v.minispinner = false;
            }
        }
    }

    /**
     * Sets configuration dialog and chart
     * @param panelContent panel content to build configuration .
     */
    buildGlobalconfiguration(panelContent: any) {

        if (!panelContent.query.query.modeSQL) {

            panelContent.query.query.fields.forEach(element => {
                PanelInteractionUtils.loadColumns(this, this.tables.find(t => t.table_name === element.table_id));
                PanelInteractionUtils.moveItem(this, this.columns.find(c => c.column_name === element.column_name));
            });

        }

        this.queryLimit = panelContent.query.query.queryLimit;
        PanelInteractionUtils.handleFilters(this, panelContent.query.query);
        PanelInteractionUtils.handleFilterColumns(
            this,
            panelContent.query.query.filters,
            panelContent.query.query.fields
        );
        PanelInteractionUtils.handleCurrentQuery(this);

        this.chartForm.patchValue({
            chart: this.chartUtils.chartTypes.find(o => o.subValue === panelContent.fluxoChart)
        });

        PanelInteractionUtils.verifyData(this);

        const config = ChartsConfigUtils.recoverConfig(panelContent.chart, panelContent.query.output.config);
        this.changeChartType(panelContent.chart, panelContent.fluxoChart, config);

        this.display_v.saved_panel = true;
        this.display_v.minispinner = false;


    }


    /**
     * Updates panel content with actual state
     */
    public savePanel() {
        this.panel.title = this.pdialog.getTitle();
        if (!_.isEmpty(this.graficos) || this.modeSQL) {

            this.display_v.saved_panel = true;
            const query = this.initObjectQuery(this.modeSQL);
            const chart = this.chartForm.value.chart.value ? this.chartForm.value.chart.value : this.chartForm.value.chart;
            const fluxoChart = this.panelChart.props.fluxoChart;

            this.panel.content = { query, chart, fluxoChart };

            /**This is to repaint on panel redimension */
            if (['parallelSets', 'kpi', 'treeMap', 'scatterPlot', 'knob', 'funnel', 'sunburst'].includes(chart)) {
                this.renderChart(this.currentQuery, this.chartLabels, this.chartData, chart, fluxoChart, this.panelChartConfig.config);
            }

        } else {
            this.display_v.saved_panel = false;
        }
        this.display_v.page_dialog = false;

        //not saved alert message
        this.dashboardService._notSaved.next(true);

    }

    public initObjectQuery(modeSQL: boolean) {
        if (modeSQL) {
            return QueryUtils.initSqlQuery(this);
        } else {
            return QueryUtils.initFluxoQuery(this)
        }
    }

    /**
     * Reloads panels chart when runQuery() is called with globalFilters
     */
    public reloadContent() {
        const content = this.panel.content;
        const output = this.panel.content.query.output;
        PanelInteractionUtils.verifyData(this);
        const config = output.styles ? new ChartConfig(output.styles) : new ChartConfig(output.config);
        this.changeChartType(content.chart, content.fluxoChart, config);
        this.chartForm.patchValue({ chart: this.chartUtils.chartTypes.find(o => o.subValue === content.fluxoChart) });
    }

    /**
     * Triggers PanelChartComponent.ngOnChanges() 
     * @param query Query object.
     * @param chartLabels data labels.
     * @param chartData data values.
     * @param type chart type.
     * @param layout chart layout.
     */
    private renderChart(query: any, chartLabels: any[], chartData: any[], type: string, subType: string, config: ChartConfig) {

        const chartConfig = config || new ChartConfig(ChartsConfigUtils.setVoidChartConfig(type));
        this.panelChartConfig = new PanelChart({
            query: query,
            data: { labels: chartLabels, values: chartData },
            chartType: type,
            config: chartConfig,
            fluxoChart: subType,
            maps: this.inject.dataSource.model.maps,
            size: { x: this.panel.w, y: this.panel.h },
            linkedDashboardProps: this.panel.linkedDashboardProps,

        });
    }

    /**
     * Updates chart configuration properties
     */
    public setChartProperties() {
        const config = this.panelChart.getCurrentConfig();
        //W T F F!!!!!!!!!!!=)&/=)!/(!&=)&)!=
        if (config
            && ['bar', 'line', 'horizontalBar', 'polarArea', 'doughnut'].includes(config.chartType)
            && config.chartType === this.graficos.chartType) {
            this.graficos = this.panelChart.getCurrentConfig();
        }
    }


    /**
     * Changes chart type 
     * @param type chart type
     * @param content panel content
     */
    public changeChartType(type: string, subType: string, config?: ChartConfig) {

        this.graficos = {};
        let allow = _.find(this.chartTypes, c => c.value === type);
        this.display_v.chart = type;
        this.graficos.chartType = type;
        this.graficos.fluxoChart = subType;
        this.graficos.addTrend = config && config.getConfig() ? config.getConfig()['addTrend'] : false;

        if (!_.isEqual(this.display_v.chart, 'no_data') && !allow.ngIf && !allow.tooManyData) {
            this.panelChart.destroyComponent();

            const _config = config || new ChartConfig(ChartsConfigUtils.setVoidChartConfig(type));

            this.renderChart(this.currentQuery, this.chartLabels, this.chartData, type, subType, _config);
        }

    }

    /**
     * @return current chart layout
     */
    public getChartStyles(chart: string) {
        if (this.panel.content && this.panel.content.chart === chart) {
            return new ChartConfig(this.panel.content.query.output.config);
        } else {
            return null;
        }
    }

    /**
     * 
     */
    public onTableInputKey(event: any) {
        this.setTablesData();
        if (event.target.value) {
            this.tablesToShow = this.tablesToShow
                .filter(table => table.display_name.default.toLowerCase().includes(event.target.value.toLowerCase()));
        }

    }

    public onColumnInputKey(event: any) {
        if (!_.isNil(this.userSelectedTable)) {
            PanelInteractionUtils.loadColumns(this, this.tablesToShow.filter(table => table.table_name === this.userSelectedTable)[0]);
            if (event.target.value) {
                this.columns = this.columns
                    .filter(col => col.display_name.default.toLowerCase().includes(event.target.value.toLowerCase()));
            }
        }
    }

    /**
     * Move column with drag and drop
     * @param event 
     */
    public drop(event: CdkDragDrop<string[]>) {
        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            transferArrayItem(event.previousContainer.data,
                event.container.data,
                event.previousIndex,
                event.currentIndex);
        }
    }

    /* Condicions Drag&Drop */
    public isAllowed = (drag?: CdkDrag, drop?) => false;

    /**
     * Opens columnDialog
     * @param column 
     * @param isFilter is filter column or normal column
     */
    public openColumnDialog(column: Column, isFilter?: boolean): void {
        this.disableBtnSave();
        const p = {
            selectedColumn: _.cloneDeep(column),
            currentQuery: this.currentQuery,
            inject: this.inject,
            panel: this.panel,
            table: this.findTable(column.table_id),
            filters: this.selectedFilters
        };

        if (!isFilter) {
            this.configController = new FluxoDialogController({
                params: p,
                close: (event, response) => {
                    if (response.length > 0) {
                        response.forEach(f => {
                            if (_.isNil(this.selectedFilters.find(o => o.filter_id === f.filter_id))) {
                                this.selectedFilters.push(f);
                            }
                            if (f.removed) {
                                this.selectedFilters = _.filter(this.selectedFilters, o => o.filter_id !== f.filter_id);
                            }
                        });
                    }
                    this.configController = undefined;
                }
            });
        } else {
            this.filterController = new FluxoDialogController({
                params: p,
                close: (event, response) => {
                    if (response.length > 0) {
                        response.forEach(f => {
                            if (_.isNil(this.selectedFilters.find(o => o.filter_id === f.filter_id))) {
                                this.selectedFilters.push(f);
                            }
                            if (f.removed) {
                                this.selectedFilters = _.filter(this.selectedFilters, o => o.filter_id !== f.filter_id);
                            }
                        });
                    }
                    this.filterController = undefined;
                }
            });
        }
    }

    /**
     * find table by name
     * @param t table name
     */
    private findTable(t: string): string {
        return this.tables.find(table => table.table_name === t).display_name.default;
    }

    /**
     * Sets global filter (called from dashboardComponent)
     * @param filter filter so set
     */
    public setGlobalFilter(filter) {
        if (filter.filter_elements[0].value1.length === 0) {
            let filters = this.globalFilters;
            this.globalFilters = filters.filter(f => f.filter_id !== filter.filter_id);
        } else {
            let filters = this.globalFilters;
            this.globalFilters = filters.filter(f => f.filter_id !== filter.filter_id)
            this.globalFilters.push(filter)
        }
    }

    /* Funcions generals de la pagina */
    public disableBtnSave = () => this.display_v.btnSave = true;

    public ableBtnSave = () => this.display_v.btnSave = false;

    onTopChange() {
        this.display_v.btnSave = true;
    }

    public openEditarConsulta(): void {
        this.display_v.page_dialog = true;
        this.ableBtnSave();
        PanelInteractionUtils.verifyData(this);
    }

    /**
     * Reset state when panel edition is cancelled
     */
    public closeEditarConsulta(): void {
        // Reset all the variables
        this.display_v.saved_panel = false;
        this.columns = [];
        this.currentQuery = [];
        if (this.panelDeepCopy.query) {

            this.panelDeepCopy.query.query.filters = this.mergeFilters(this.panelDeepCopy.query.query.filters, this.globalFilters);
            this.filtredColumns = [];
            //Reassing sqlQuery -if exists
            this.currentSQLQuery = this.panelDeepCopy.query.query.SQLexpression;
            this.modeSQL = this.panelDeepCopy.query.query.modeSQL;
            this.noSql = this.panelDeepCopy.query.query.noSql;
        }

        this.loadChartsData(this.panelDeepCopy);
        this.userSelectedTable = undefined;
        this.tablesToShow = this.tables;
        this.display_v.chart = '';
        // this.index = this.modeSQL ? 1 : 0;
        this.display_v.page_dialog = false;
    }

    /**
     * Set new chart properties when editionChartPanel is closed
     * @param event 
     * @param properties properties to set
     */
    public onCloseChartProperties(event, properties): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {
            if (properties) {

                this.graficos = {};
                this.graficos = _.cloneDeep(properties);
                this.panel.content.query.output.config = { colors: this.graficos.chartColors, chartType: this.graficos.chartType };
                const layout = new ChartConfig(new ChartJsConfig(this.graficos.chartColors, this.graficos.chartType, this.graficos.addTrend, this.graficos.addComparative));

                this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, layout);
            }
            //not saved alert message
            this.dashboardService._notSaved.next(true);
        }
        this.chartController = undefined;
    }

    public onCloseTableProperties(event, properties: TableConfig): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {
            if (properties) {
                this.panel.content.query.output.config = properties;
                const config = new ChartConfig(properties);

                this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, config);

            }
            //not saved alert message
            this.dashboardService._notSaved.next(true);
        }
        this.tableController = undefined;
    }

    public onCloseMapProperties(event, response: { color: string, logarithmicScale: boolean, legendPosition: string }): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {
            this.panel.content.query.output.config.color = response.color;
            this.panel.content.query.output.config.logarithmicScale = response.logarithmicScale;
            this.panel.content.query.output.config.legendPosition = response.legendPosition;
            const config = new ChartConfig(this.panel.content.query.output.config);
            this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, config);
            this.dashboardService._notSaved.next(true);
        }
        this.mapController = undefined;
    }

    public onCloseSankeyProperties(event, response): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {

            this.panel.content.query.output.config.colors = response.colors;
            const config = new ChartConfig(this.panel.content.query.output.config);
            this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, config);

            this.dashboardService._notSaved.next(true);

        }
        this.sankeyController = undefined;
    }

    public onCloseTreeMapProperties(event, response): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {

            this.panel.content.query.output.config.colors = response.colors;
            const config = new ChartConfig(this.panel.content.query.output.config);
            this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, config);

            this.dashboardService._notSaved.next(true);

        }
        this.treeMapController = undefined;
    }

    public onCloseFunnelProperties(event, response): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {

            this.panel.content.query.output.config.colors = response.colors;
            const config = new ChartConfig(this.panel.content.query.output.config);
            this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, config);

            this.dashboardService._notSaved.next(true);

        }
        this.funnelController = undefined;
    }

    public onCloseScatterProperties(event, response): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {

            this.panel.content.query.output.config.colors = response.colors;
            const config = new ChartConfig(this.panel.content.query.output.config);
            this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, config);
            this.dashboardService._notSaved.next(true);

        }
        this.scatterPlotController = undefined;
    }
    public onCloseSunburstProperties(event, response): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {
            this.panel.content.query.output.config.colors = response.colors;
            const config = new ChartConfig(this.panel.content.query.output.config);
            this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, config);
            this.dashboardService._notSaved.next(true);
        }
        // Fa que desapareixi el dialeg
        this.sunburstController = undefined;
    }
    public onCloseKnobProperties(event, response): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {

            this.panel.content.query.output.config = response;
            const config = new ChartConfig(this.panel.content.query.output.config);
            this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, config);

            this.dashboardService._notSaved.next(true);

        }
        this.knobController = undefined;
    }

    public onCloseLinkDashboardProperties(event, response: LinkedDashboardProps): void {

        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {

            this.panel.linkedDashboard = response ? true : false;
            this.panel.linkedDashboardProps = response;
            this.renderChart(
                this.currentQuery, this.chartLabels, this.chartData,
                this.graficos.chartType, this.graficos.fluxoChart, ChartsConfigUtils.setConfig(this)
            );

            this.dashboardService._notSaved.next(true);
        }

        this.linkDashboardController = undefined;
    }

    public onCloseKpiProperties(event, response): void {
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {

            this.panel.content.query.output.config.alertLimits = response.alerts;
            this.panel.content.query.output.config.sufix = response.sufix;

            const config = new ChartConfig(this.panel.content.query.output.config);

            this.renderChart(this.currentQuery, this.chartLabels, this.chartData, this.graficos.chartType, this.graficos.fluxoChart, config);

            this.dashboardService._notSaved.next(true);
        }
        this.kpiController = undefined;
    }

    public handleTabChange(event: any): void {
        this.index = event.index;
        if (this.index === 1) {
            const content = this.panel.content;
            /**Reload  to render, needs timeOut for whatever reason :/  */
            if (content &&
                (
                    content.chart === 'coordinatesMap'
                    || content.chart === 'geoJsonMap'
                    || content.chart === 'parallelSets'
                    || content.chart === 'treeMap'
                    || content.chart === 'scatterPlot'
                    || content.chart === 'funnel'
                    || content.chart === 'knob'
                    || content.chart === 'sunburst')
            ) {

                setTimeout(() => {

                    const config = ChartsConfigUtils.recoverConfig(content.chart, content.query.output.config);
                    this.changeChartType(content.chart, content.fluxoChart, config);
                })
            }
        }
    }

    public onResize(event) {
        this.display_v.responsive = event.currentTarget.innerWidth <= 1440;
    }

    /** Run query From dashboard component */
    public runQueryFromDashboard = (globalFilters: boolean) => QueryUtils.runQuery(this, globalFilters);

    /**
    * Runs actual query when execute button is pressed to check for heavy queries
    */
    public runManualQuery = () => QueryUtils.runManualQuery(this);

    public moveItem = (column: any) => PanelInteractionUtils.moveItem(this, column);

    public searchRelations = (c: Column, noseusa: any) => PanelInteractionUtils.searchRelations(this, c);

    public loadColumns = (table: any) => PanelInteractionUtils.loadColumns(this, table);

    public removeColumn = (c: Column, list?: string) => PanelInteractionUtils.removeColumn(this, c, list);

    public getOptionDescription = (value: string): string => EbpUtils.getOptionDescription(value);

    public getOptionIcon = (value: string): string => EbpUtils.getOptionIcon(value);

    public chartType = (type: string): number => EbpUtils.chartType(type);

    public getTooManyDataDescription = ():
        string => $localize`:@@tooManyValuestext:Hay demasiados valores para este gráfico. Agrega o filtra los datos para poder visualizarlos mejor.`

    public getChartType() {
        if (this.panel.content) {
            return this.panel.content.chart;
        } else return null;
    }

    public switchAndBuildQuery() {
        if (!this.modeSQL) return QueryUtils.initFluxoQuery(this);
        else return QueryUtils.initSqlQuery(this);
    }


    public removePanel(): void {
        this.remove.emit(this.panel.id);
    }

    public clonePanel(panel: FluxoBlankPanelComponent): void {
        let panel2 = { ...panel.panel };
        panel2.id = this.fileUtiles.generateUUID();
        panel2.title = `Copia de ${panel.panel.title}`;
        // Copiamos los filtros con otro ID y sin valores por defecto, evitando duplicados
        const queryFilters = panel2.content.query.query.filters;
        let queryFilterNew = [];
        let filtrosSet = [];
        queryFilters.forEach(element => {
            const name = element.filter_column;
            if (!filtrosSet.includes(name)) {
                filtrosSet.push(name);
                let copia = {...element};
                copia.filter_id = this.fileUtiles.generateUUID();
                copia.filter_elements = [];
                queryFilterNew.push(copia);
            }
        });

        panel2.content.query.query.filters = queryFilterNew;
        delete panel2['x'];
        delete panel2['y'];
        this.create.emit(panel2);
    }

    public showDescription(event): void {
        this.description = event.description.default;
    }

    public async getQuery($event) {

        this.display_v.minispinnerSQL = true;
        this.queryFromServer = null;

        this.op.toggle($event);

        const query = QueryUtils.initFluxoQuery(this);
        let serverQuery = await QueryUtils.getQueryFromServer(this, query);

        let whereIndex = serverQuery.lastIndexOf('where 1 = 1');
        const TO_REPLACE_SIZE = 16;
        if (whereIndex >= 0) {
            serverQuery = serverQuery.substring(0, whereIndex - 1) + '\nwhere ' + serverQuery.substring(whereIndex + TO_REPLACE_SIZE, serverQuery.length);
        }
        let length = serverQuery.length;

        for (let i = 0; i < length; i++) {
            if (serverQuery[i] === '\n') {
                serverQuery = serverQuery.slice(0, i) + " " + serverQuery.slice(i);
                length++;
                i++;
            }
        }
        this.display_v.minispinnerSQL = false;
        this.queryFromServer = serverQuery;
    }

    public migrateQuery() {
        this.currentSQLQuery = this.queryFromServer;
        this.queryFromServer = '';
        this.currentQuery = [];
        this.modeSQL = true;
    }

    public async changeQueryMode(): Promise<void> {

        this.currentSQLQuery = '';
        this.currentQuery = [];
        this.display_v.btnSave = true;
    }

    public accopen(e) {

    }
    /** This funciton return the display name for a given table. Its used for the query resumen      */
    public getNiceTableName(table) {
        return this.tables.find(t => t.table_name === table).display_name.default;
    }
}