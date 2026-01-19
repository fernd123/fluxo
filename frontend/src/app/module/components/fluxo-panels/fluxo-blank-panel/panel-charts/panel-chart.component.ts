import { filter } from 'rxjs/operators';
import { FluxoKnob } from '../../../fluxo-knob/fluxoKnob';
import { FluxoKnobComponent } from '../../../fluxo-knob/fluxo-knob.component';
import { FluxoScatter } from '../../../fluxo-scatter/fluxo-scatter.component';
import { FluxoTreeMap } from '../../../fluxo-treemap/fluxo-treemap.component';
import { TreeMap } from '../../../fluxo-treemap/fluxo-treeMap';
import { FluxoD3Component } from '../../../fluxo-d3/fluxo-d3.component';
import { TableConfig } from './chart-configuration-models/table-config';
import {
    Component, OnInit, Input, SimpleChanges,
    OnChanges, ViewChild, ViewContainerRef, ComponentFactoryResolver,
    OnDestroy, Output, EventEmitter, Self, ElementRef, NgZone
} from '@angular/core';
import { FluxoKpiComponent } from '../../../fluxo-kpi/fluxo-kpi.component';
import { FluxoTableComponent } from '../../../fluxo-table/fluxo-table.component';
import { PanelChart } from './panel-chart';
import { ChartUtilsService, StyleConfig, StyleProviderService } from '@fluxo/services/service.index';

import { Column } from '@fluxo/models/model.index';
import { FluxoChartComponent } from '@fluxo/components/fluxo-chart/fluxo-chart.component';
import { FluxoColumnDate } from '@fluxo/components/fluxo-table/fluxo-columns/fluxo-column-date';
import { FluxoColumnNumber } from '@fluxo/components/fluxo-table/fluxo-columns/fluxo-column-number';
import { FluxoColumnText } from '@fluxo/components/fluxo-table/fluxo-columns/fluxo-column-text';
import { FluxoTable } from '@fluxo/components/fluxo-table/fluxo-table';
import { KpiConfig } from './chart-configuration-models/kpi-config';
import { FluxoMapComponent } from '@fluxo/components/fluxo-map/fluxo-map.component';
import { FluxoGeoJsonMapComponent } from '@fluxo/components/fluxo-map/fluxo-geoJsonMap.component';

import * as _ from 'lodash';
import { FluxoMap } from '@fluxo/components/fluxo-map/fluxo-map';
import { FluxoD3 } from '@fluxo/components/fluxo-d3/fluxo-d3';
import { FluxoFunnelComponent } from '@fluxo/components/fluxo-funnel/fluxo-funnel.component';
import { FluxoSunburstComponent } from '@fluxo/components/fluxo-sunburst/fluxo-sunburst.component';
import { SunBurst } from '@fluxo/components/fluxo-sunburst/fluxo-sunbrust';
import { ScatterPlot } from '@fluxo/components/fluxo-scatter/fluxo-scatter';




@Component({
    selector: 'panel-chart',
    templateUrl: './panel-chart.component.html',
    styleUrls: []
})
export class PanelChartComponent implements OnInit, OnChanges, OnDestroy {
    ngOnDestroy(): void {
        this.destroyComponent();
    }

    @Input() props: PanelChart;
    @Output() configUpdated: EventEmitter<any> = new EventEmitter<any>(null);

    @ViewChild('chartComponent', { read: ViewContainerRef, static: true }) entry: ViewContainerRef;


    /*Chart's containers for panel body and preview panel*/
    public componentRef: any;
    public currentConfig: any;
    public NO_DATA: boolean;

    /**Styles */
    public fontColor: string;
    public fontFamily: string;
    public fontSize: number;
    public backgroundColor: string;


    constructor(public resolver: ComponentFactoryResolver,
        private chartUtils: ChartUtilsService,
        @Self() private ownRef: ElementRef,
        private zone: NgZone,
        private styleProviderService: StyleProviderService) {
        this.styleProviderService.panelFontColor.subscribe(color => {
            this.fontColor = color;
            if(this.props && ['doughnut', 'polarArea', 'bar', 'horizontalBar', 'line', 'barline'].includes(this.props.chartType)) this.ngOnChanges(null);
        });

        this.styleProviderService.panelFontFamily.subscribe(family => {
            this.fontFamily = family;
            if(this.props && ['doughnut', 'polarArea', 'bar', 'horizontalBar', 'line', 'barline'].includes(this.props.chartType)) this.ngOnChanges(null);
        });

        this.styleProviderService.panelFontSize.subscribe(size => {
            this.fontSize = size;
            if(this.props && ['doughnut', 'polarArea', 'bar', 'horizontalBar', 'line', 'barline'].includes(this.props.chartType)) this.ngOnChanges(null);
        });
    }


    ngOnInit(): void {
        this.NO_DATA = false;
    }

    ngOnChanges(changes: SimpleChanges): void {

        /**
         * If data change chart type
         */
        if (this.props.data && this.props.data.values.length !== 0
            && !this.props.data.values.reduce((a, b) => a && b.every(element => element === null), true)) {

            setTimeout(_ => {
                this.NO_DATA = false;
            });

            this.changeChartType();

        }
        /**
         * If no data
         */
        else {
            this.destroyComponent();
            setTimeout(_ => {
                this.NO_DATA = true;
            })

        }
    }

    getDimensions() {
        return { width: this.ownRef.nativeElement.offsetWidth, height: this.ownRef.nativeElement.offsetHeight }
    }

    /**
     * changes chart Type
     */
    public changeChartType() {
        const type = this.props.chartType;
        if (['table', 'crosstable'].includes(type)) {
            this.renderFluxoTable(type);
        }
        if (['doughnut', 'polarArea', 'bar', 'horizontalBar', 'line', 'barline'].includes(type)) {
            this.renderEdaChart(type);
        }
        if (type === 'kpi') {
            this.renderFluxoKpi();
        }
        if (['geoJsonMap', 'coordinatesMap'].includes(type)) {
            this.renderMap(type);
        }
        if (type === 'parallelSets') {
            this.renderParallelSets();
        }
        if (type === 'treeMap') {
            this.renderTreeMap();
        }
        if (type === 'scatterPlot') {
            this.renderScatter();
        }
        if (type === 'knob') {
            this.renderKnob()
        }
        if (type === 'funnel') {
            this.renderFunnel();
        }
        if (type === 'sunburst') {
            this.renderSunburst();
        }
    }

    /**
     * renders a table component
     * @param type table or crosstable
     */
    private renderFluxoTable(type) {
        if (type === 'table') {
            this.createFluxoTableComponent(type);
        }
        if (type === 'crosstable') {
            this.createFluxoTableComponent(type);
        }
    }

    /**
     * Renders fluxoChartComponent
     * @param type 
     */
    private renderEdaChart(type: string) {

        const isbarline = this.props.fluxoChart === 'barline';
        const isstacked = this.props.fluxoChart === 'stackedbar';

        const dataDescription = this.chartUtils.describeData(this.props.query, this.props.data.labels);
        const dataTypes = this.props.query.map(column => column.column_type);

        let values = _.cloneDeep(this.props.data.values);

        /**
        * add comparative
        */
        let cfg: any = this.props.config.getConfig();

        if (!!cfg.addComparative
            && (['line', 'bar'].includes(cfg.chartType))
            && this.props.query.length === 2
            && this.props.query.filter(field => field.column_type === 'date').length > 0
            && ['month', 'week'].includes(this.props.query.filter(field => field.column_type === 'date')[0].format)) {

            values = this.chartUtils.comparePeriods(this.props.data, this.props.query);
            let types = this.props.query.map(field => field.column_type);
            let dateIndex = types.indexOf('date');
            dataTypes.splice(dateIndex, 0, 'date');
            let dateCol = dataDescription.otherColumns.filter(c => c.index === dateIndex)[0];
            let newCol = { name: dateCol.name + '_newDate', index: dateCol.index + 1 };
            dataDescription.otherColumns.push(newCol);
            dataDescription.totalColumns++;

        }


        const chartData = this.chartUtils.transformDataQuery(this.props.chartType, values,
            dataTypes, dataDescription, isbarline);

        const minMax = this.props.chartType !== 'line' ? { min: null, max: null } : this.chartUtils.getMinMax(chartData);

        const manySeries = chartData[1].length > 10 ? true : false;
        const styles:StyleConfig = {
            fontFamily: this.fontFamily,
            fontSize: this.fontSize,
            fontColor: this.fontColor
        }
        const config = this.chartUtils.initChartOptions(this.props.chartType, dataDescription.numericColumns[0].name,
            dataDescription.otherColumns, manySeries, isstacked, this.getDimensions(), this.props.linkedDashboardProps, minMax, styles);


        /**Add trend datasets*/
        cfg = this.props.config.getConfig();
        if (cfg.addTrend && (cfg.chartType === 'line')) {
            let trends = [];
            chartData[1].forEach(serie => {
                let trend = this.chartUtils.getTrend(serie);
                trends.push(trend);
            });
            trends.forEach(trend => chartData[1].push(trend));
        }

        let chartConfig: any = {};
        chartConfig.chartType = this.props.chartType;
        chartConfig.fluxoChart = this.props.fluxoChart;
        chartConfig.chartLabels = chartData[0];

        if (type === 'doughnut' || type === 'polarArea') {
            chartConfig.chartData = chartData[1];
        } else {
            chartConfig.chartDataset = chartData[1];
        }

        chartConfig.chartOptions = config.chartOptions;
        chartConfig.chartColors = this.chartUtils.recoverChartColors(this.props.chartType, this.props.config);

        chartConfig.linkedDashboardProps = this.props.linkedDashboardProps;


        this.createFluxoChartComponent(chartConfig);
    }

    /**
     * Creates a chart component
     * @param inject chart configuration
     */
    private createFluxoChartComponent(inject: any) {
        this.currentConfig = inject;
        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoChartComponent);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;
        this.configUpdated.emit();
    }

    /**
      * Creates a table component
      * @param inject chart configuration
      */
    private createFluxoTableComponent(type: string) {

        this.entry.clear();

        const factory = this.resolver.resolveComponentFactory(FluxoTableComponent);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = this.initializeTable(type, this.props.config.getConfig());
        this.componentRef.instance.inject.value = this.chartUtils.transformDataQueryForTable(this.props.data.labels, this.props.data.values);
        const config = this.props.config.getConfig();

        if (config) {

            this.componentRef.instance.inject.rows = (<TableConfig>config).visibleRows;
            this.setTableProperties((<TableConfig>config));

        }

        this.componentRef.instance.inject.onNotify.subscribe(data => {
            (<TableConfig>config).visibleRows = data;
        });
        this.componentRef.instance.inject.onSortPivotEvent.subscribe(data => {
            (<TableConfig>config).sortedSerie = data;
        });
        this.componentRef.instance.inject.onSortColEvent.subscribe(data => {
            (<TableConfig>config).sortedColumn = data;
        });
        this.currentConfig = this.componentRef.instance.inject;
        this.componentRef.instance.inject.linkedDashboardProps = this.props.linkedDashboardProps;
    }

    private setTableProperties(config: TableConfig) {
        this.componentRef.instance.inject.withColTotals = config.withColTotals;
        this.componentRef.instance.inject.withColSubTotals = config.withColSubTotals;
        this.componentRef.instance.inject.withRowTotals = config.withRowTotals;
        this.componentRef.instance.withTrend = config.withTrend;
        this.componentRef.instance.inject.resultAsPecentage = config.resultAsPecentage;
        this.componentRef.instance.inject.checkTotals(null, config.visibleRows);
        this.componentRef.instance.inject.sortedSerie = config.sortedSerie;
        this.componentRef.instance.inject.sortedColumn = config.sortedColumn;
        this.configUpdated.emit();
    }

    /**renderKnob */

    private renderKnob() {
        let chartConfig: FluxoKnob = new FluxoKnob();
        const dataTypes = this.props.query.map(column => column.column_type);
        chartConfig.data = this.chartUtils.transformData4Knob(this.props.data, dataTypes);
        chartConfig.dataDescription = this.chartUtils.describeData4Knob(this.props.query, this.chartUtils.transformData4Knob(this.props.data, dataTypes));
        chartConfig.color = this.props.config['config']['color'] ? this.props.config['config']['color'] : null;
        chartConfig.limits = this.props.config['config']['limits'] ? this.props.config['config']['limits'] : null;
        this.createFluxoKnobComponent(chartConfig)

    }

    private createFluxoKnobComponent(inject) {
        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoKnobComponent);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;
    }

    /**
   * Renders a KPIComponent
   */
    private renderFluxoKpi() {
        let chartConfig: any = {};
        chartConfig.value = this.props.data.values[0][0];
        chartConfig.header = this.props.query[0].display_name.default;
        const config: any = this.props.config;
        const alertLimits = config.config.alertLimits;
        if (config) {
            chartConfig.sufix = (<KpiConfig>config.getConfig()).sufix;
            chartConfig.alertLimits = alertLimits;
        } else {
            chartConfig.sufix = '';
            chartConfig.alertLimits = [];
        }

        this.createFluxoKpiComponent(chartConfig);

    }

    /**
     * creates a kpiComponent
     * @param inject 
     */
    private createFluxoKpiComponent(inject: any) {

        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoKpiComponent);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;
        this.componentRef.instance.onNotify.subscribe(data => {
            const kpiConfig = new KpiConfig(data.sufix, inject.alertLimits);
            (<KpiConfig><unknown>this.props.config.setConfig(kpiConfig));
        })
    }

    private renderMap(type: string) {
        let inject = new FluxoMap();
        inject.div_name = 'map_' + (this.randomID()).toString();
        inject.data = this.props.data.values;
        inject.labels = this.props.query.map(field => field.display_name.default);
        inject.maps = this.props.maps;
        inject.query = this.props.query;
        inject.coordinates = this.props.config['config']['coordinates'] ? this.props.config['config']['coordinates'] : null;
        inject.zoom = this.props.config['config']['zoom'] ? this.props.config['config']['zoom'] : null;
        inject.color = this.props.config['config']['color'] ? this.props.config['config']['color'] : '#006400';
        inject.logarithmicScale = this.props.config['config']['logarithmicScale'] ? this.props.config['config']['logarithmicScale'] : false;
        inject.legendPosition = this.props.config['config']['legendPosition'] ? this.props.config['config']['legendPosition'] : 'bottomleft';
        inject.linkedDashboard = this.props.linkedDashboardProps;
        if (type === 'coordinatesMap') {
            this.createMapComponent(inject)
        } else {
            this.createGeoJsonMapComponent(inject);
        }
    }

    private createMapComponent(inject: FluxoMap) {
        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoMapComponent);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;
    }

    private createGeoJsonMapComponent(inject: FluxoMap) {
        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoGeoJsonMapComponent);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;
    }

    private renderParallelSets() {

        const dataDescription = this.chartUtils.describeData(this.props.query, this.props.data.labels);

        let inject: FluxoD3 = new FluxoD3;
        inject.size = this.props.size;
        inject.id = this.randomID();
        inject.data = this.props.data;
        inject.dataDescription = dataDescription;
        inject.colors = this.props.config.getConfig()['colors'];
        inject.linkedDashboard = this.props.linkedDashboardProps;

        this.createParallelSetsComponent(inject);
    }

    private createParallelSetsComponent(inject: any) {
        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoD3Component);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;

    }

    private renderFunnel() {

        const dataDescription = this.chartUtils.describeData(this.props.query, this.props.data.labels);

        let inject: FluxoD3 = new FluxoD3;
        inject.size = this.props.size;
        inject.id = this.randomID();
        inject.data = this.props.data;
        inject.dataDescription = dataDescription;
        inject.colors = this.props.config.getConfig()['colors'];
        inject.linkedDashboard = this.props.linkedDashboardProps;

        this.createFunnelComponent(inject);
    }

    private createFunnelComponent(inject: any) {
        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoFunnelComponent);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;

    }

    private renderTreeMap() {

        const dataDescription = this.chartUtils.describeData(this.props.query, this.props.data.labels);

        let inject: TreeMap = new TreeMap;
        inject.size = this.props.size;
        inject.id = this.randomID();
        inject.data = this.props.data;
        inject.dataDescription = dataDescription;
        inject.colors = this.props.config.getConfig()['colors'];
        inject.linkedDashboard = this.props.linkedDashboardProps;

        this.createTreeMap(inject);
    }

    private createTreeMap(inject: any) {
        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoTreeMap);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;

    }

    private renderScatter() {

        const dataDescription = this.chartUtils.describeData(this.props.query, this.props.data.labels);

        let inject: ScatterPlot = new ScatterPlot;
        inject.size = this.props.size;
        inject.id = this.randomID();
        inject.data = this.props.data;
        inject.dataDescription = dataDescription;
        inject.colors = this.props.config.getConfig()['colors'];
        inject.linkedDashboard = this.props.linkedDashboardProps;

        this.createScatter(inject);
    }

    private createScatter(inject: any) {
        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoScatter);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;

    }


    private renderSunburst() {

        const dataDescription = this.chartUtils.describeData(this.props.query, this.props.data.labels);

        let inject: SunBurst = new SunBurst;

        inject.size = this.props.size;
        inject.id = this.randomID();
        inject.data = this.props.data;
        inject.dataDescription = dataDescription;
        inject.colors = this.props.config.getConfig()['colors'];
        inject.linkedDashboard = this.props.linkedDashboardProps;

        this.createSunburst(inject);
    }

    private createSunburst(inject: any) {
        this.entry.clear();
        const factory = this.resolver.resolveComponentFactory(FluxoSunburstComponent);
        this.componentRef = this.entry.createComponent(factory);
        this.componentRef.instance.inject = inject;

    }

    private randomID() {
        return Math.floor((1 + Math.random()) * 0x10000)
            .toString(16)
            .substring(1);
    }

    /**
     * Destroys current component
     */
    public destroyComponent() {
        if (this.componentRef) {
            this.componentRef.destroy();
        }
    }

    /**
     * Initializes table
     * @param type 
     * @param configs 
     */
    private initializeTable(type: string, configs?: any): FluxoTable {
        const tableColumns = [];
        //console.log("WARNING! Unique names");
        for (let i = 0, n = this.props.query.length; i < n; i += 1) {

            const label = this.props.data.labels[i];
            const r: Column = this.props.query[i];

            if (_.isEqual(r.column_type, 'date')) {
                // No em surt aixoooo
                tableColumns.push(new FluxoColumnDate({ header: r.display_name.default, field: label, description: r.description.default }));
            } else if (_.isEqual(r.column_type, 'numeric')) {
                // No em surt aixoooo
                tableColumns.push(new FluxoColumnNumber({ header: r.display_name.default, field: label, description: r.description.default }))
            } else if (_.isEqual(r.column_type, 'text')) {
                // No em surt aixoooo
                tableColumns.push(new FluxoColumnText({ header: r.display_name.default, field: label, description: r.description.default }));
            } else if (_.isEqual(r.column_type, 'text')) {
                // No em surt aixoooo
                tableColumns.push(new FluxoColumnText({ header: r.display_name.default, field: label, description: r.description.default }));
            }
            else if (_.isEqual(r.column_type, 'coordinate')) {
                tableColumns.push(new FluxoColumnNumber({ header: r.display_name.default, field: label, description: r.description.default }));
            }
        }
        if (type === 'table') {
            return new FluxoTable({ cols: tableColumns, ...configs });
        } else if (type === 'crosstable') {
            return new FluxoTable({ cols: tableColumns, pivot: true, ...configs });
        }

    }

    /**
     * @return current chart config
     */
    public getCurrentConfig() {
        return this.currentConfig;
    }


}