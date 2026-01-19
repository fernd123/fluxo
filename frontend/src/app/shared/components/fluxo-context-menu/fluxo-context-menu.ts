import { Dialog } from 'primeng/dialog';
import * as _ from 'lodash';
import { FluxoContextMenuItem } from './fluxo-context-menu-item';

export class FluxoContextMenu {
    public dialog: Dialog;
    public header: string;
    public display: boolean = false;
    public style: any = { position: 'relative' };
    public left: number;
    public top: number;
    public contextMenuItems: FluxoContextMenuItem[];

    constructor(init: Partial<FluxoContextMenu>) {
        Object.assign(this, init);
    }

    showContextMenu(event?: any) {
        this.display = true;
        if (event) {
            this.left = _.subtract(event.x, 326);
            
            if(screen.height - event.y > 400){
                this.top = event.y;
            }else{
                this.top = event.y - 300;
            }

            const position = { left: this.left+'px', top: this.top+'px' };

            Object.assign(this.style, position)
            this.dialog.style = this.style;
        }
    }

    hideContextMenu() {
        this.display = false;

        this.removeExpanded(this.contextMenuItems);
    }

    removeExpanded(items: any) {
        const me = this;

        _.forEach(items, (item) => {
            delete item.expanded;

            if (!_.isNil(item.items)) {
                me.removeExpanded(item.items);
            }
        });
    }
}
