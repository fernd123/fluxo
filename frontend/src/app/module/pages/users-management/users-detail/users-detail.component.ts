import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AlertService, GroupService, UserService } from '@fluxo/services/service.index';
import { FluxoDialog, FluxoDialogAbstract, FluxoDialogCloseEvent } from '@fluxo/shared/components/shared-components.index';
import Swal, { SweetAlertOptions } from 'sweetalert2';
import * as _ from 'lodash';


@Component({
    selector: 'app-users-detail',
    templateUrl: './users-detail.component.html',
    styleUrls: ['./users-detail.component.css']
})

export class UsersFitxaComponent extends FluxoDialogAbstract {
    private iam: boolean;
    public dialog: FluxoDialog;
    public form: FormGroup;
    public user: any = {};
    public roles: any[] = [];
    public btnLabel: string;
    public submitted: boolean = false;

    constructor(private userService: UserService,
        private groupService: GroupService,
        private alertService: AlertService,
        private fb: FormBuilder) {
        super();

        this.dialog = new FluxoDialog({
            show: () => this.onShow(),
            hide: () => this.onClose(FluxoDialogCloseEvent.NONE),
            title: $localize`:@@newUserTitle:CREAR NUEVO USUARIO`,
            style: { width: '80%', height: '70%', top: "-4em", left: '1em' }
        });

        this.form = this.fb.group({
            firstname: [null, Validators.required],
            name: [null, Validators.required],
            email: [null, [Validators.required]],
            password: [null, Validators.nullValidator],
            rpassword: [null, Validators.nullValidator],
            role: [[], Validators.nullValidator]
        });
    }

    get f() { return this.form.controls; }

    onShow(): void {
        this.loadDetail();
    }

    async loadDetail() {
        this.btnLabel = 'REGISTRAR';
        await this.loadGroups();

        if (this.controller.params.id) {

            let title = $localize`:@@userDetailHeader: USUARIO`
            this.dialog.setTitle(`${title} - ${_.toUpper(this.controller.params.name)}`);
            this.btnLabel = $localize`:@@userDetailSaveButton:GUARDAR`;
            //this.form.controls['password'].disable({ onlySelf: true })
            this.loadUser();
        }
    }

    loadUser() {
        this.userService.getUser(this.controller.params.id).subscribe(
            res => {
                const user = res.user;
                this.form.patchValue({ firstname: user.firstname, name: user.name, email: user.email, password: user.password, rpassword: user.password });

                const rolesNames = [];
                for (const userRole of user.role) {
                    for (const role of this.roles) {
                        if (userRole._id === role._id) {
                            rolesNames.push(role);
                        }
                    }
                }

                this.form.get('role').setValue(rolesNames);

                this.iam = user.email === JSON.parse(sessionStorage.getItem('user')).email;
            }, err => this.alertService.addError(err)
        );
    }

    loadGroups(): Promise<boolean> {
        return new Promise((resolve, reject) => {
            this.groupService.getGroups().subscribe(
                groups => {
                    this.roles = groups.map(g => ({ _id: g._id, name: g.name, role: g.role }));
                    resolve(true);
                },
                err => {
                    this.alertService.addError(err);
                    reject(err);
                }
            );
        });
    }

    saveUser() {
        this.submitted = true;
        const options =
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
                confirmButtonColor: '#3085d6'
            } as SweetAlertOptions;

        if (this.form.invalid) {
            this.alertService.addError($localize`:@@IncorrectForm:Formulario incorrecto. Revise los campos obligatorios.`);
        } else {
            const form = this.form.value;
            this.user.firstname = form.firstname;
            this.user.name = form.name;
            this.user.email = form.email;
            this.user.role = form.role;

            if (_.isNil(this.user.firstname)) {
                this.form.get('firstname').setErrors({ incorrect: true });
                this.alertService.addError('Formulario incorrecto. Nombre y apellidos obligatorios');
            }

            if (_.isNil(this.user.name)) {
                this.form.get('name').setErrors({ incorrect: true });
                this.alertService.addError('Formulario incorrecto. Nombre de usuario obligatorio');
            }

            if (_.isNil(this.user.email)) {
                this.form.get('email').setErrors({ incorrect: true });
                this.alertService.addError('Formulario incorrecto. Email obligatorio');
            }

            if (this.user.role.length == 0) {
                this.form.get('role').setErrors({ incorrect: true });
                this.alertService.addError('Formulario incorrecto. Rol obligatorio');
            }

            if (this.form.invalid) {
                return;
            }

            if (this.controller.params.id) {
                this.user._id = this.controller.params.id;
                if (this.iam) {
                    this.userService.updateUser(this.user).subscribe(
                        () => this.onClose(FluxoDialogCloseEvent.UPDATE),
                        err => this.alertService.addError(err)
                    );
                } else if (!this.iam) {
                    this.userService.manageUpdateUsers(this.user).subscribe(
                        (res) => {
                            this.onClose(FluxoDialogCloseEvent.UPDATE);
                            Swal.fire(options);
                        },
                        err => this.alertService.addError(err)
                    );
                }
            } else {
                if (!this.isMatch('password', 'rpassword')) {
                    return this.alertService.addWarning($localize`:@@PasswordsNotEqual:Las contraseñas no coinciden`);
                }
                this.user.password = form.password;
                this.userService.createUser(this.user).subscribe(
                    res => {
                        this.onClose(FluxoDialogCloseEvent.NEW);
                        options.title = "Usuario creado";
                        Swal.fire(options);
                    }, err => {
                        Swal.fire($localize`:@@RegisterError:Error al registrarse`, err.text, 'error');
                    }
                );
            }
        }
    }

    isMatch(value1: string, value2: string): boolean {
        const pass1 = this.form.controls[value1].value;
        const pass2 = this.form.controls[value2].value;

        return pass1 === pass2;
    }

    closeDialog() {
        this.onClose(FluxoDialogCloseEvent.NONE);
    }

    onClose(event: FluxoDialogCloseEvent, response?: any): void {
        return this.controller.close(event, response);
    }

}
