import { NgModule, CUSTOM_ELEMENTS_SCHEMA  } from '@angular/core';

// Module
import { CoreModule } from '../../core/core.module';
import { SharedModule } from '../../shared/shared.module';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FluxoBlankPanelComponent } from './fluxo-panels/fluxo-blank-panel/fluxo-blank-panel.component';
import { PanelChartComponent} from './fluxo-panels/fluxo-blank-panel/panel-charts/panel-chart.component'


// Component
import {
    FluxoChartComponent,
    FluxoTableComponent,
    FluxoDashboardPanelComponent,
    FluxoTitlePanelComponent,
    FluxoKpiComponent,
    ColumnDialogComponent,
    FilterDialogComponent,
    ChartDialogComponent,
    TableDialogComponent,
    AlertDialogComponent,
    FluxoMapComponent,
    FluxoGeoJsonMapComponent,
    MapEditDialogComponent,
    KpiEditDialogComponent,
    FluxoD3Component,
    SankeyDialog,
    LinkDashboardsComponent,
    TitleDialogComponent,
    FluxoTreeMap,
    TreeMapDialog,
    FluxoScatter,
    ScatterPlotDialog,
    FluxoKnobComponent,
    Knob,
    KnobDialogComponent,
    TableGradientDialogComponent,
    FluxoFunnelComponent,
    FunnelDialog,
    CumSumAlertDialogComponent,
    FluxoSunburstComponent,
    SunburstDialogComponent

 } from './component.index';
import { SafeUrlPipe } from './fluxo-panels/fluxo-title-panel/urlSanitizer.pipe';
import { SafeHtmlPipe } from './fluxo-panels/fluxo-title-panel/htmlSanitizer.pipe';
import { GlobalIndicatorDialogComponent } from '../pages/dashboard/global-indicator-dialog/global-indicator-dialog.component';


@NgModule({
    imports: [
        CoreModule,
        SharedModule,
        DragDropModule 
    ],
    declarations: [
        FluxoBlankPanelComponent,
        FluxoDashboardPanelComponent,
        FluxoTitlePanelComponent,
        SafeUrlPipe,
        SafeHtmlPipe,
        FluxoTableComponent,
        FluxoChartComponent,
        FluxoKpiComponent,
        ColumnDialogComponent,
        FilterDialogComponent,
        ChartDialogComponent,
        TableDialogComponent,
        PanelChartComponent,
        AlertDialogComponent,
        CumSumAlertDialogComponent,
        FluxoMapComponent,
        FluxoGeoJsonMapComponent,
        MapEditDialogComponent,
        KpiEditDialogComponent,
        FluxoD3Component,
        SankeyDialog,
        TreeMapDialog,
        LinkDashboardsComponent,
        TitleDialogComponent,
        GlobalIndicatorDialogComponent,
        FluxoTreeMap,
        FluxoScatter,
        ScatterPlotDialog,
        FluxoKnobComponent,
        Knob,
        KnobDialogComponent,
        TableGradientDialogComponent,
        FluxoFunnelComponent,
        FunnelDialog,
        FluxoSunburstComponent,
        SunburstDialogComponent
    ],
    exports: [
        FluxoBlankPanelComponent,
        FluxoDashboardPanelComponent,
        FluxoTitlePanelComponent,
        SafeUrlPipe,
        SafeHtmlPipe,
        FluxoTableComponent,
        FluxoChartComponent,
        FluxoKpiComponent,
        PanelChartComponent,
        FluxoMapComponent,
        FluxoGeoJsonMapComponent,
        FluxoD3Component,
        FluxoFunnelComponent,
        LinkDashboardsComponent,
        TitleDialogComponent,
        GlobalIndicatorDialogComponent,
        FluxoTreeMap,
        FluxoScatter,
        FluxoKnobComponent,
        Knob,
        KnobDialogComponent,
        TableGradientDialogComponent,
        FunnelDialog,
        FluxoSunburstComponent,
        SunburstDialogComponent
    ],
    entryComponents: [FluxoChartComponent, FluxoKpiComponent, FluxoTableComponent, FluxoMapComponent, FluxoD3Component, FluxoTreeMap, 
                        FluxoScatter, FluxoKnobComponent, Knob, FluxoFunnelComponent,FluxoSunburstComponent],
    schemas: [CUSTOM_ELEMENTS_SCHEMA ]
})
export class ComponentsModule { }
