import {Component} from '@angular/core';
import {SelectItem} from 'primeng/api';
import {FluxoDialog, FluxoDialogCloseEvent, FluxoDialogAbstract} from '@fluxo/shared/components/shared-components.index';
import {Relation} from '@fluxo/models/data-source-model/data-source-models';
import {DataSourceService} from '@fluxo/services/api/datasource.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { AlertService } from '@fluxo/services/service.index';

@Component({
    selector: 'app-table-relations-dialog',
    templateUrl: './table-relations-dialog.component.html',
    styleUrls: ['./table-relations-dialog.component.css']
})

export class TableRelationsDialogComponent extends FluxoDialogAbstract {
    public dialog: FluxoDialog;
    // Drop down vars
    public sourceCols: any[] = [];
    public targetTables: any[] = [];
    public targetCols: any[] = [];

    public sourceCol: any;
    public targetTable: any;
    public targetCol: any;

    public selectedTargetCols : Array<any> = [];
    public selectedSourceCols : Array<any> = [];

    public showTargetTables = false;

    public form: FormGroup;

    constructor(
        private dataModelService: DataSourceService,
        private formBuilder: FormBuilder,
        private alertService: AlertService) {
        super();


        this.dialog = new FluxoDialog({
            show: () => this.onShow(),
            hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
            title: $localize`:@@addRelationTo:Añadir relación a la tabla`
        });
        this.dialog.style = { width: '40%', height: '50%', top:"-4em", left:'1em' };

        this.form = this.formBuilder.group({
            sourceCol: [null, Validators.required],
            targetTable: [null, Validators.required],
            targetCol: [null, Validators.required]
        }); //, {validators: this.checkOrder('sourceCol', 'targetTable')});
    }

    onShow(): void {
        const title = this.dialog.title;
        this.dialog.title = `${title} ${this.controller.params.table.name}`;
        this.sourceCols = this.controller.params.table.columns;
        this.targetTables = this.dataModelService.getModel().map(t => {
            const item: SelectItem = { label: t.display_name.default, value: t };
            return item;
        });
    }

    disableDrop(){
        return this.showTargetTables === false;
    }
    enableTargetTables(){
        this.form.controls.targetTable.enable();
    }

    saveRelation() {
        if (this.form.invalid) {
            return this.alertService.addError('Recuerde llenar los campos obligatorios');
        } else {

            const rel: Relation = {
                source_table: this.controller.params.table.technical_name,
                source_column: this.selectedSourceCols.map(c => c.column_name),
                target_table: this.form.controls.targetTable.value.value.table_name,
                target_column: this.selectedTargetCols.map(c => c.column_name),
                visible: true
            };
          
           this.onClose(FluxoDialogCloseEvent.NEW, rel);
        }
    }

    getColumnsByTable() {
        this.targetCols = [];
        let tmpTable = this.form.controls.targetTable.value;
        tmpTable.value.columns.filter(c => c.column_type === this.form.value.sourceCol.column_type).forEach(col => {
            this.targetCols.push({ label: col.display_name.default, value: col })
        });

    }

    addRelation(){

        this.targetTable = this.form.controls.targetTable.value.label;
        this.form.controls.targetTable.disable();

        this.selectedSourceCols.push(this.form.value.sourceCol);
        this.selectedTargetCols.push(this.form.value.targetCol);

    }

    deleteRelation(index) {
        this.selectedSourceCols.splice(index, 1);
        this.selectedTargetCols.splice(index, 1);
        if(this.selectedSourceCols.length === 0) this.form.controls.targetTable.enable();
      }

    closeDialog() {
        this.sourceCol = '';
        this.targetTable = '';
        this.targetCol = '';
        this.onClose(FluxoDialogCloseEvent.NONE);
    }

    onClose(event: FluxoDialogCloseEvent, response?: any): void {
        return this.controller.close(event, response);
    }
}
