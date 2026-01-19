import {Component} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {FluxoDialog, FluxoDialogAbstract, FluxoDialogCloseEvent} from '@fluxo/shared/components/shared-components.index';
import {AlertService, GroupService, UserService} from '@fluxo/services/service.index';
import {Group} from '@fluxo/models/user-models/group-model';
import {IGroup} from '@fluxo/services/api/group.service';
import * as _ from 'lodash';

@Component({
    selector: 'app-group-detail',
    templateUrl: './group-detail.component.html',
    styleUrls: ['./group-detail.component.css']
})

export class GroupDetailComponent extends FluxoDialogAbstract {
    public dialog: FluxoDialog;
    public group: Group;
    public form: FormGroup;
    public lists = {
        avaibles: [],
        selecteds: []
    };
    public roles: any[];
    public imageUpload: File;
    public imageTemp: any;
    public submitted: boolean = false;

    constructor( private userService: UserService,
                 private groupService: GroupService,
                 private alertService: AlertService) {
        super();

        this.dialog = new FluxoDialog({
            show: () => this.onShow(),
            hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
            title: 'CREAR NUEVO GRUPO'
        });

        this.form = new FormGroup({
            name: new FormControl(null, Validators.required),
            role: new FormControl(null, Validators.required),
            img: new FormControl(null),
            users: new FormControl(null),
        });

        this.roles = [{label: 'USER', value: 'USER_ROLE'}, {label: 'ADMIN', value: 'ADMIN_ROLE'}];
        this.lists.avaibles = [];
        this.lists.selecteds = [];
    }

    get f() { return this.form.controls; }

    onShow(): void {
        this.load();
    }

    load(): void {
        this.userService.getUsers().subscribe(
            users => {
                this.lists.avaibles = users;
                if (this.controller.params.id) {
                    this.dialog.setTitle(`GRUPO: ${this.controller.params.name}`);
                    this.groupService.getGroup(this.controller.params.id).subscribe(
                        group => {
                            this.group = group;

                            for (const user of group.users) {
                                this.lists.selecteds.push(_.find(this.lists.avaibles, userA => _.isEqual(user._id, userA._id)));
                            }

                            this.lists.avaibles = _.difference(this.lists.avaibles, this.lists.selecteds);
                            this.form.patchValue({name: group.name, role: _.find(this.roles, r => _.isEqual(r.value, group.role))});
                        },
                        err => this.alertService.addError(err)
                    );
                }
            },
            err => this.alertService.addError(err)
        );


    }

    selectImage(file: File): void {
        if (!file) {
            this.imageUpload = null;
            return;
        }

        if (file.type.indexOf('image') < 0) {
            this.alertService.addError('El archivo seleccionado no es una imagen');
            this.imageUpload = null;
            return;
        }

        this.imageUpload = file;

        const reader = new FileReader();
        const urlImageTemp = reader.readAsDataURL(file);

        reader.onloadend = () => this.imageTemp = reader.result;
    }

    save(): void {
        this.submitted = true;
        this.form.controls['role'].setValue('USER_ROLE');

        if (this.form.valid) {
            const group: IGroup = {
                name: this.form.value.name,
                role: this.form.value.role,
                img: this.imageUpload,
                users: this.lists.selecteds.map(user => user._id)
            };

            if (!this.controller.params.id) {
                this.groupService.insertGroup(group).subscribe(
                    () => this.onClose(FluxoDialogCloseEvent.NEW),
                    err => this.alertService.addError(err)
                );
           } else {
                this.groupService.updateGroup(this.controller.params.id, group).subscribe(
                    () => this.onClose(FluxoDialogCloseEvent.UPDATE),
                    err => this.alertService.addError(err)
                );
            }
        }else{
            this.alertService.addError('Formulario incorrecto, revise los campos');
        }
    }

    closeDialog(): void {
        this.onClose(FluxoDialogCloseEvent.NONE);
    }

    onClose(event: FluxoDialogCloseEvent, response?: any): void {
        return this.controller.close(event);
    }
}
