import { LinkedDashboardProps } from '@fluxo/components/fluxo-panels/fluxo-blank-panel/link-dashboards/link-dashboard-props';

export enum FluxoPanelType {
    BLANK,
    TITLE
}

export class FluxoPanel {
    public id: string;
    public title: string;
    public type: FluxoPanelType;
    public isGlobalIndicator: boolean = false;
    public w: number;
    public h: number;
    public dragAndDrop: boolean = true;
    public resizable: boolean = true;
    public x: number;
    public y: number;
    public content: any[any];
    public inject: any = {};
    public tamanyMobil: IMobileSizes = {x: 0, y: 0, w: 0, h: 0};
    public tamanyMig: IMidSizes = {x: 0, y: 0, w: 0, h: 0};
    public size : number ;
    public linkedDashboard : boolean = false;
    public linkedDashboardProps : LinkedDashboardProps;
    public conditionRule ?: any; // Solo para indicadores globales
    public conditionStyles ?: any; // Solo para indicadores globales

    constructor(init?: Partial<FluxoPanel>) {
        Object.assign(this, init);
    }
}

interface IMobileSizes {
    x: number;
    y: number;
    w: number;
    h: number;
}
interface IMidSizes {
    x: number;
    y: number;
    w: number;
    h: number;
}
