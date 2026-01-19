import { Component, OnInit, Input, EventEmitter, Output, ViewChild, ElementRef } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import { FluxoKpi } from './fluxo-kpi';
import es from '@angular/common/locales/es';

@Component({
    selector: 'fluxo-kpi',
    templateUrl: './fluxo-kpi.component.html'
})

export class FluxoKpiComponent implements OnInit {
    @Input() inject: FluxoKpi;
    @Output() onNotify: EventEmitter<any> = new EventEmitter();
    @ViewChild('kpiContainer')
    kpiContainer: ElementRef;

    sufixClick: boolean = false;
    color: string;
    backgroundColor: string;
    defaultColor = '#67757c';
    warningColor = '#ff8100';
    containerHeight: number = 20;
    containerWidth: number = 20;

    constructor() { }

    ngOnInit() {
        registerLocaleData(es);
        if (this.inject.alertLimits.length > 0) {
            this.inject.alertLimits.forEach(alert => {
                const operand = alert.operand, warningColor = alert.color;
                const type = alert.type;
                const value1 = this.inject.value, value2 = alert.value;
                if (this.color !== this.defaultColor) this.defaultColor = this.color;
                switch (operand) {
                    case '<':
                        if (value1 < value2) {
                            this.color = warningColor;
                            this.decideTextOrBackground(type);
                        } else {
                            this.color = this.defaultColor;
                        }
                        break;
                    case '=':
                        if (value1 === value2) {
                            this.color = warningColor;
                            this.decideTextOrBackground(type);
                        } else {
                            this.defaultColor;
                        }
                        break;
                    case '>':
                        if (value1 > value2) {
                            this.color = warningColor;
                            this.decideTextOrBackground(type);
                        } else {
                            this.color = this.defaultColor;
                        }
                        break;
                    default: this.color = this.defaultColor;
                }

            });
        }
    }


    decideTextOrBackground(type) {
        switch (type) {
            case 'text':
                this.color = this.color;
                this.backgroundColor = "";
                break;
            case 'background':
                let colorCopy = this.color + "";
                this.backgroundColor = colorCopy;
                this.color = this.defaultColor;
                break;
            default:
                this.backgroundColor = "";
        }
    }

    setSufix(): void {
        this.sufixClick = !this.sufixClick;
        this.onNotify.emit({ sufix: this.inject.sufix })
    }

    getStyle(): any {
        return { 'font-weight': 'bold', 'font-size': this.getFontSize() + 'px', display: 'inline', 'white-space': 'nowrap', color: this.color }
    }

    getFontSize(): string {
        let result: number = 1;
        //  By default is the height / 2
        result = this.containerHeight / 2;
        // But maybe the widht is no enought.... lets check...
        if (result * 4 > this.containerWidth) {
            result = this.containerWidth / 4;
        }
        // But maybe the string lenght is too long... lets check 
        let strlen = (this.inject.value + this.inject.sufix).length;
        if (strlen * result > this.containerWidth * 2) {
            result = result / 2
        }
        // Ok.... we are done...
        return result.toFixed().toString();

    }

    ngAfterViewInit() {
        const width = this.kpiContainer.nativeElement.offsetWidth;
        const height = this.kpiContainer.nativeElement.offsetHeight;
        let self = this;
        if (this.backgroundColor != null) {
            self.kpiContainer.nativeElement.parentElement.parentElement.parentElement.parentElement.parentElement.parentElement.style.backgroundColor = this.backgroundColor;
            setInterval(() => {
                let elem = self.kpiContainer.nativeElement?.parentElement?.parentElement?.parentElement?.parentElement?.parentElement?.parentElement?.style;
                //let rgbValue = elem.backgroundColor.split(",");
                if (elem != null)
                    if (elem.backgroundColor == null || elem.backgroundColor == 'none' || elem.backgroundColor == "") {
                        elem.backgroundColor = this.backgroundColor;
                    } else {
                        elem.backgroundColor = "";
                    }
            }, 2000);
        } else {
            self.kpiContainer.nativeElement.parentElement.parentElement.parentElement.parentElement.parentElement.parentElement.style.backgroundColor = null;
        }


        if (width > 0) {
            this.containerHeight = height;
            this.containerWidth = width;
        }


    }

    private componentToHex(c) {
        var hex = c.toString(16);
        return hex.length == 1 ? "0" + hex : hex;
    }

    private rgbToHex(r, g, b) {
        return "#" + this.componentToHex(r) + this.componentToHex(g) + this.componentToHex(b);
    }



}
