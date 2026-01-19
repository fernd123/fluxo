import { FluxoColumnFilter } from "../fluxo-column-filter/fluxo-column-filter";

export abstract class FluxoColumn {
    width: any;
    field: any;
    header: any;
    description:any;
    filter: FluxoColumnFilter;
    styleClass: any;
    type: string;
    sortable: boolean = true;
    editable: boolean = false;
    total: boolean = false;
    max: boolean = false;
    min: boolean = false;
    group: string;
    rowspan: number = 4;
    rowTotal : boolean = false;
    visible : boolean = true;
    click : (row:any) => void  = () => {};

    cellStyle: (value: any, row: any) => any = () => {};
    joinArray: (value: any, row: any) => any = () => {};

    constructor() {

    }

}
