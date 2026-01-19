import {FluxoColumn} from '@fluxo/components/fluxo-table/fluxo-columns/fluxo-column';

export class FluxoColumnFunction extends FluxoColumn {
    
    click : (row:any) => void  = () => {};

    public constructor(init: Partial<FluxoColumnFunction>) {
        super();
        Object.assign(this, init);
        this.type = 'FluxoColumnFunction';
        this.sortable = false;
        this.width = '40px';
        this.field = '#'; // Si no dóna error amb el filtre global de taula 
       
    }
}
