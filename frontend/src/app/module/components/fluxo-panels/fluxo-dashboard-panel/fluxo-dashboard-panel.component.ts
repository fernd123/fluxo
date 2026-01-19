import { Component, OnInit, Input } from '@angular/core';

@Component({
    selector: 'fluxo-dashboard-panel',
    templateUrl: './fluxo-dashboard-panel.component.html',
    styleUrls: []
})

export class FluxoDashboardPanelComponent implements OnInit {
    @Input() header: string;
    @Input() configStyle: any = {"background": "inherit"};

    constructor() { }

    ngOnInit() { }

}
