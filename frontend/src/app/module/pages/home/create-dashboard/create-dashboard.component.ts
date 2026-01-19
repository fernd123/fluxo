import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService, DashboardService, DataSourceService, GroupService, IGroup, SidebarService, SidebarUploadService, StyleProviderService } from '@fluxo/services/service.index';
import { FluxoDialog, FluxoDialogCloseEvent, FluxoDialogAbstract } from '@fluxo/shared/components/shared-components.index';
import { SelectItem } from 'primeng/api';
import * as _ from 'lodash';
import { Router } from '@angular/router';
@Component({
    selector: 'app-create-dashboard',
    templateUrl: './create-dashboard.component.html'
})

export class CreateDashboardComponent extends FluxoDialogAbstract {
    public dialog: FluxoDialog;
    public form: FormGroup;
    public dss: any[] = [];
    public grups: IGroup[] = [];
    public visibleTypes: SelectItem[] = [];
    public display = {
        groups: false
    };

    constructor(
        private dashboardService: DashboardService,
        private groupService: GroupService,
        private formBuilder: FormBuilder,
        private alertService: AlertService,
        private stylesProviderService: StyleProviderService,
        private sidebarUploadService: SidebarUploadService,
        private sidebarService: SidebarService,
        private router: Router
    ) {
        super();
        this.sidebarService.getDataSourceNames();
        this.sidebarService.getDataSourceNamesForDashboard();
        this.initializeDialog();
        this.initializeForm();
        this.onShow();
    }

    public onShow(): void {
        this.loadGroups();
    }

    private initializeDialog(): void {
        this.dialog = new FluxoDialog({
            show: () => this.onShow(),
            hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
            style: { height: '50%', width: '60%', top: '58.3906px', position: 'relative' },
            title: $localize`:@@newDashboardtitle:CREA UN NUEVO CUADRO DE MANDOS`
        });
    }

    private initializeForm(): void {
        this.form = this.formBuilder.group({
            name: [null, Validators.required],
            ds: [null, Validators.required],
            visible: [null, Validators.required],
            group: [null]
        });

        this.visibleTypes = [
            { label: $localize`:@@groupPanel:Público`, value: 'shared', icon: 'fa fa-share-alt' },
            { label: $localize`:@@groupPanel:Rol`, value: 'group', icon: 'fa fa-fw fa-users' },
            { label: $localize`:@@privatePanel:Privado`, value: 'private', icon: 'fa fa-fw fa-lock' },
        ];

        this.form.controls['visible'].setValue(this.visibleTypes[2].value);
    }

    private loadGroups(): void {
        this.sidebarService.currentDatasourcesDB.subscribe(
            data => {
                this.dss = data;
                this.dss.sort((a, b) => {
                    let va = a.model_name.toLowerCase();
                    let vb = b.model_name.toLowerCase();
                    return va < vb ? -1 : va > vb ? 1 : 0
                });
            },
            err => this.alertService.addError(err)
        );

        /*if (this.controller?.params?.dataSources == undefined) {
            this.sidebarService.getDataSources().subscribe((res: any) => {
                debugger;
                this.dss = res.ds;
                this.dss.sort((a, b) => {
                    let va = a.model_name.toLowerCase();
                    let vb = b.model_name.toLowerCase();
                    return va < vb ? -1 : va > vb ? 1 : 0
                });
            });
        }
        else {

            this.dss = this.controller.params.dataSources.sort((a, b) => {
                let va = a.model_name.toLowerCase();
                let vb = b.model_name.toLowerCase();
                return va < vb ? -1 : va > vb ? 1 : 0
            });
        }*/

        this.groupService.getGroupsByUser().subscribe(
            res => {
                this.grups = res;

                if (this.grups.length === 0) {
                    this.visibleTypes.splice(1, 1);
                }
            }, err => {
                this.alertService.addError(err)
            }
        );
    }

    public handleSelectedBtn(event): void {
        const groupControl = this.form.get('group');
        this.display.groups = event.value === 'group';

        if (this.display.groups) {
            groupControl.setValidators(Validators.required);
        }

        if (!this.display.groups) {

            groupControl.setValidators(null);
            groupControl.setValue(null);
        }

    }

    public createNewDashboard(): void {

        if (this.form.invalid) {
            this.alertService.addError('Recuerde rellenar los campos obligatorios');
        } else {
            const ds = { _id: this.form.value.ds._id };
            const body = {
                config: {
                    title: this.form.value.name, visible: this.form.value.visible, ds, tag: null,
                    refreshTime: null,
                    styles: this.stylesProviderService.generateDefaultStyles()
                },
                group: this.form.value.group
                    ? _.map(this.form.value.group, '_id')
                    : undefined
            };

            this.dashboardService.addNewDashboard(body).subscribe(
                r => {
                    //this.onClose(FluxoDialogCloseEvent.NEW, r.dashboard)
                    this.goToDashboard(r);
                    this.sidebarUploadService.uploadDirectAccess = true;
                    this.sidebarUploadService.uploadDirectAccessEmitter.next(this.sidebarUploadService.uploadDirectAccess);
                },
                err => this.alertService.addError(err)
            );
        }
    }

    public closeDialog(): void {
        this.form.reset();
        this.onClose(FluxoDialogCloseEvent.NONE);
    }

    public onClose(event: FluxoDialogCloseEvent, response?: any): void {
        this.controller.close(event, response);
    }

    public goToDashboard(dashboard): void {
        if (dashboard) {
            this.router.navigate(['/dashboard', dashboard.dashboard._id]);
        } else {
            this.alertService.addError($localize`:@@ErrorMessage:Ha ocurrido un error`);
        }
    }

}
