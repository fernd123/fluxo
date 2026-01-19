import * as _ from 'lodash';
import { FluxoColumnFilter } from './fluxo-column-filter';

export class FluxoColumnFilterMultiSelect extends FluxoColumnFilter {
    constructor(options?: any) {
        super(options);

        this.type = 'FluxoColumnFilterMultiSelect';
        if (_.isNil(this.comparationMethod)) {
            this.comparationMethod = 'in';
        }

        this.options = [];

        this.style = {width: '100%', 'text-align': 'center'};
    }

    init(values: any) {
        this.options = [];
        for (const obj of values) {
            if (!_.isNil(obj)) {
                this.options.push({label: obj, value: obj});
            }
        }

        this.ngModel = null;
    }
}
