import { Component, OnInit } from '@angular/core';
import { UserService, AlertService, GroupService } from '@fluxo/services/service.index';
import { FluxoColumnContextMenu, FluxoColumnText, FluxoTable } from '@fluxo/components/component.index';
import { FluxoDialogCloseEvent, FluxoContextMenuItem, FluxoContextMenu, FluxoDialogController } from '@fluxo/shared/components/shared-components.index';
import Swal, { SweetAlertOptions } from 'sweetalert2';
import * as _ from 'lodash';
import { Group } from '@fluxo/models/model.index';

@Component({
    selector: 'app-group-list',
    templateUrl: './group-list.component.html',
    styleUrls: ['./group-list.component.css']
})

export class GroupListComponent implements OnInit {
    public fitxa: FluxoDialogController;
    public table: FluxoTable;
    public groups: any = [];
    private groupsOriginal: any = [];
    private options =
        {
            title: `Datos actualizados correctamente`,
            icon: 'success',
            showClass: {
                popup: 'animated fadeInDown faster',
                icon: 'animated heartBeat delay-1s'
            },
            hideClass: {
                popup: 'animated fadeOutUp faster',
            },
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Confirmar',
            cancelButtonText: 'Cancelar',
            showCancelButton: true
        } as SweetAlertOptions;

    constructor(private userService: UserService,
        private groupService: GroupService,
        private alertService: AlertService) {

        this.table = new FluxoTable({
            alertService: this.alertService,
            search: true,
            contextMenu: new FluxoContextMenu({
                header: $localize`:@@rowOptions:OPCIONES DE LA FILA`,
                contextMenuItems: [
                    new FluxoContextMenuItem({
                        label: $localize`:@@EDITCAP:EDITAR`,
                        command: () => this.fitxa = new FluxoDialogController({
                            params: { id: this.table.getContextMenuRow()._id, name: this.table.getContextMenuRow().name },
                            close: (event, response) => this.onCloseFitxa(event, response)
                        })
                    }),
                    new FluxoContextMenuItem({
                        label: $localize`:@@deleteCAP:ELIMINAR`,
                        command: () => this.deleteGroup(this.table.getContextMenuRow())
                    })
                ]
            }),
            cols: [
                new FluxoColumnContextMenu(),
                new FluxoColumnText({ field: 'name', header: $localize`:@@usersName:NOMBRE` }),
                new FluxoColumnText({ field: 'role', header: $localize`:@@usersRole:ROLE` })
            ],
            autolayout: false
        });
    }

    ngOnInit() {
        this.loadGroupList();
    }

    loadGroupList() {
        this.groupService.getGroups().subscribe(
            groups => {
                this.groups = groups;
                this.groupsOriginal = this.groups;

                if (this.groups != undefined) {
                    this.groups.forEach(group => {
                        let name = group.name;
                        let initials = name.charAt(0) + name.charAt(1);
                        group.initials = initials.toUpperCase();
                    });

                }

            }
        );
        this.table.load(this.groupService.getGroups());
    }

    crateNewGroup() {
        this.fitxa = new FluxoDialogController({
            params: { id: null },
            close: (event) => this.onCloseFitxa(event)
        });
    }

    /** Busca un rol segun el texto introducido */
    searchRole(text: string) {
        if (text.length == 0) {
            this.groups = this.groupsOriginal;
        } else {
            this.groups = this.groupsOriginal.filter(role => {
                return role.name.toLowerCase().includes(text.toLowerCase()) || role.name.toLowerCase().includes(text.toLowerCase());
            });
        }
    }


    /**
     * Abre la ficha del rol
     * @param role 
     */
    clickRoleCard(role: Group) {
        this.fitxa = new FluxoDialogController({
            params: { id: role._id, name: role.name },
            close: (event, response) => this.onCloseFitxa(event, response)
        });
    }

    deleteGroup(group) {
        this.table._hideContexMenu();
        this.options.title = 'ELIMINAR ROL';
        this.options.text = `Confirme si desea borrar permanentemente el rol ${group.name} y sus datos asociados`;
        this.options.icon = `warning`;
        this.options.showCancelButton = true;
        
        Swal.fire(this.options).then(borrado => {
            if (borrado.value) {
                this.groupService.deleteGroup(group._id).subscribe(
                    () => {
                        this.options.title = 'ROL BORRADO';
                        this.options.text = ``;
                        this.options.icon = `success`;
                        this.options.showCancelButton = false;
                        Swal.fire(this.options).then(res => { });
                        this.loadGroupList();
                    },
                    err => this.alertService.addError(err)
                );
            }
        });
    }

    onCloseFitxa(event: FluxoDialogCloseEvent, response?: any) {
        this.table._hideContexMenu();
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {
            this.options.title = _.isEqual(event, FluxoDialogCloseEvent.UPDATE) ? `ROL ACTUALIZADO` : `ROL CREADO`;
            this.options.text = '';
            this.options.showCancelButton = false;
            this.options.icon = `success`;

            Swal.fire(this.options).then(res => {
                this.table.reload();
                this.loadGroupList();
            });
        }

        this.fitxa = undefined;
    }

}
