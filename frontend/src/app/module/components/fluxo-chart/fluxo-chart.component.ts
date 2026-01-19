import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { FluxoChart } from './fluxo-chart';
import { BaseChartDirective, Color } from 'ng2-charts';
import { ChartsColors } from '@fluxo/configs/index';

@Component({
    selector: 'fluxo-chart',
    templateUrl: './fluxo-chart.component.html',
    styleUrls: []
})

export class FluxoChartComponent implements OnInit {
    @ViewChild('fluxoChart') fluxoChart: BaseChartDirective;
    @Input() inject: FluxoChart;

    public update: boolean;

    public static defaultChartColors: Color[] = FluxoChartComponent.generateChartColors();
    public static defaultPieColors: Color[] = FluxoChartComponent.generatePiecolors();

    public static generateChartColors(iterations?: number) {
        let MAX_ITERATIONS = 200;
        let out = [];
        let col = ChartsColors;

        for (let i = 0; i < MAX_ITERATIONS; i += 50) {
            for (let j = 0; j < col.length; j++) {
                out.push(
                    {
                        backgroundColor: `rgba(${col[j][0]}, ${col[j][1]}, ${col[j][2]}, 0.4)`,
                        borderColor: `rgba(${col[j][0]}, ${col[j][1]}, ${col[j][2]}, 1)`,
                        pointBackgroundColor: `rgba(${col[j][0]}, ${col[j][1]}, ${col[j][2] + i}, 0.9)`,
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: `rgba(${col[j][0]}, ${col[j][1]}, ${col[j][2]}, 0.9)`

                    }
                )
            }
        }
        return out;
    }

    public static generatePiecolors() {
        let MAX_ITERATIONS = 1000;
        let out = [{ backgroundColor: [], borderColor: [] }];
        let col = ChartsColors;

        for (let i = 0; i < MAX_ITERATIONS; i += 50) {
            for (let j = 0; j < col.length; j++) {
                out[0].backgroundColor.push(
                    `rgba(${col[j][0]}, ${col[j][1]}, ${col[j][2]}, 0.8)`);
                out[0].borderColor.push(`rgba(255,255,255,1)`)
            }
        }
        return out;

    }

    constructor() {
        this.update = true;
    }

    ngOnInit(): void {
    }

    chartClicked(e: any): void {
        if (e.active.length > 0) {
            const chart = e.active[0]._chart;
            const activePoints = chart.getElementAtEvent(e.event);

            if (activePoints.length > 0) {
                // get the internal index of slice in pie chart
                const clickedElementIndex = activePoints[0]._index;

                let value: string;
                value = chart.data.labels[clickedElementIndex];

                if (this.inject.linkedDashboardProps) {
                    const props = this.inject.linkedDashboardProps;
                    const url = window.location.href.substr( 0, window.location.href.indexOf('/dashboard')) +`/dashboard/${props.dashboardID}?${props.table}.${props.col}=${value}`
                    window.open(url, "_blank");
                }
            }
        }
    }

    chartHovered({ event, active }: { event: MouseEvent, active: {}[] }): void {
      
    }

    updateChartOptions(options: any) {
        this.update = false;
        this.fluxoChart.chart.config.options = options;
        this.updateChart();
        setTimeout(() => { this.update = true; }, 0);
    }

    updateChart() {
        this.fluxoChart.chart.update();
    }

}
