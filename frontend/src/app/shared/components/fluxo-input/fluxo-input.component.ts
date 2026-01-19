import { Component, Input, ViewChild, ElementRef, AfterViewInit, DoCheck } from "@angular/core";
import { NgModel } from '@angular/forms';
import { FluxoInput } from './fluxo-input';
import { FluxoInputText } from './fluxo-input-text';

@Component({
    selector: 'fluxo-input',
    templateUrl: './fluxo-input.component.html'
})

export class FluxoInputComponent implements AfterViewInit, DoCheck {
    @Input() inject: FluxoInput;
    @ViewChild('in') in: NgModel;
    @ViewChild('reference') elementRef: ElementRef;

    ngAfterViewInit() {
        this.inject._model = this.in;
        if (this.elementRef) {
            this.inject.elementRef = this.elementRef;
        }

    }

    ngDoCheck() {
        if (this.in) {
            this.inject._model = this.in;
        }
    }

    public _isFluxoInputText(inject: FluxoInput): boolean {
        return inject instanceof FluxoInputText;
    }
}