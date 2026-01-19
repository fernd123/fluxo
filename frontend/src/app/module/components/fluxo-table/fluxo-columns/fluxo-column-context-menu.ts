import {FluxoColumn} from '@fluxo/components/fluxo-table/fluxo-columns/fluxo-column';

export class FluxoColumnContextMenu extends FluxoColumn {
    constructor() {
        super();
        this.type = 'FluxoColumnContextMenu';
        this.sortable = false;
        this.width = '40px';
        this.field = '#'; // Si no dóna error amb el filtre global de taula
    }
}
