import { Component, OnInit } from '@angular/core';
import { User } from '@fluxo/models/user-models/user.model';
import { FluxoContextMenu, FluxoContextMenuItem, FluxoDialogCloseEvent, FluxoDialogController } from '@fluxo/shared/components/shared-components.index';
import { FluxoTable, FluxoColumnText, FluxoColumnContextMenu } from '@fluxo/components/component.index';
import { UserService, AlertService, SpinnerService } from '@fluxo/services/service.index';
import Swal from 'sweetalert2';
import * as _ from 'lodash';

@Component({
    selector: 'app-users-list',
    templateUrl: './users-list.component.html',
    styles: []
})
export class UsersLlistaComponent implements OnInit {
    public userFitxa: FluxoDialogController;
    public table: FluxoTable;
    public users: User[] = [];
    private usersOriginal: User[] = [];

    constructor( private userService: UserService,
                 private spinnerService: SpinnerService,
                 private alertService: AlertService) {

        this.table = new FluxoTable({
            alertService: this.alertService,
            contextMenu: new FluxoContextMenu({
                header: $localize`:@@rowOptions:OPCIONES DE LA FILA`,
                contextMenuItems: [
                    new FluxoContextMenuItem({
                        label: $localize`:@@EDITCAP:EDITAR`,
                        command: () => this.userFitxa = new FluxoDialogController({
                            params: {id: this.table.getContextMenuRow()._id, name: this.table.getContextMenuRow().name},
                            close: (event, response) => this.onCloseFitxa(event, response)
                        })
                    }),
                    new FluxoContextMenuItem({label: 'ELIMINAR', command: () => this.deleteUser(this.table.getContextMenuRow())})
                ]
            }),
            cols: [
                new FluxoColumnContextMenu(),
                new FluxoColumnText({field: 'email', header: $localize`:@@groups1:EMAIL`}),
                new FluxoColumnText({field: 'role',  header: $localize`:@@groups2:GRUPOS`}),
                new FluxoColumnText({field: 'auth',  header: $localize`:@@groups3:AUTH`})
            ],
            autolayout:false
        });
    }

    ngOnInit() {
        this.loadUsers();
    }

    /**
     * Abre la ficha del usuario
     * @param user 
     */
    clickUserCard(user: User){
        this.userFitxa = new FluxoDialogController({
            params: {id: user._id, name: user.name},
            close: (event, response) => this.onCloseFitxa(event, response)
        });
    }

    /** Busca un usuario segun el texto introducido */
    searchUser(text: string){
        if(text.length == 0){
            this.users = this.usersOriginal;
        }else{
            this.users = this.usersOriginal.filter(user => {
                return user.firstname.toLowerCase().includes(text.toLowerCase()) || user.name.toLowerCase().includes(text.toLowerCase());
            })
        }
    }

    loadUsers() {
        this.userService.getUsers().subscribe(
            users => {
                this.users = users;
                this.usersOriginal = users;
                for (const user of users) {
                    const stringGroups = [];
                    stringGroups.push(_.map(user.role, 'name'));
                    user.role = stringGroups.join(', ');
                }
                this.table.value = users;
            }, (err) => {
                this.alertService.addError(err)
            }
        );
    }

    crateNewUser() {
        this.userFitxa = new FluxoDialogController({
            params: {id: null},
            close: (event) => this.onCloseFitxa(event)
        });
    }

    deleteUser(user: User) {
        this.table._hideContexMenu();
        if (user._id === this.userService.getUserObject()._id) {
            Swal.fire($localize`:@@cantDeleteUser:Usuario no borrado`, $localize`:@@cantSelfDelete:El usuario seleccionado es el mismo con el que has iniciado sesión`, 'error');
            return;
        }
        let title = $localize`:@@DeleteUserMessage:Confirme que desea borrar al usuario ${user.name} permanentemente `
        Swal.fire({
            title: $localize`:@@Sure:¿Estás seguro?`,
            text: `${title}`,
            icon: 'warning',
            showClass: {
                popup: 'animated fadeInDown faster',
                icon: 'animated heartBeat delay-1s'
            },
            hideClass: {
                popup: 'animated fadeOutUp faster',
            },
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: $localize`:@@DeleteUser:Confirmar`,
            cancelButtonText: `Cancelar`
        }).then(borrado => {
            if (borrado.value === true) {
                this.userService.deleteUser(user._id).subscribe(
                    () => this.loadUsers(),
                    err => this.alertService.addError(err)
                );
            }
        });
    }

    onCloseFitxa(event: FluxoDialogCloseEvent, response?: any) {
        this.table._hideContexMenu();
        if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {
            this.loadUsers();
        }

        this.userFitxa = undefined;
    }

    getInitials(user: User): string {
        const name = (user && (user.firstname || user.name)) ? (user.firstname || user.name).toString().trim() : '';
        if (!name) { return ''; }
        const letters = name.split('');
        return (letters[0] ? letters[0] : '') + (letters[1] ? letters[1] : '');
    }

    private avatarColors: string[] = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336', '#00BCD4', '#3F51B5', '#607D8B'];

    getAvatarStyle(user: User): any {
        const initials = this.getInitials(user) || '';
        const key = (initials || user && (user.firstname || user.name) || '').toString();
        let hash = 0;
        for (let i = 0; i < key.length; i++) {
            hash = key.charCodeAt(i) + ((hash << 5) - hash);
            hash = hash & hash;
        }
        const color = this.avatarColors[Math.abs(hash) % this.avatarColors.length];
        return {
            'background-color': color,
            'width': '100px',
            'height': '100px',
            'border-radius': '8px',
            'display': 'inline-flex',
            'align-items': 'center',
            'justify-content': 'center',
            'font-size': '32px',
            'color': '#ffffff',
            'font-weight': '600'
        };
    }
}
