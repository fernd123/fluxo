import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { User } from '@fluxo/models/model.index';
import { UserService } from '@fluxo/services/service.index';
import { LogoImage, SubLogoImage } from '@fluxo/configs/index';
import Swal from 'sweetalert2';
import * as _ from 'lodash';
import anime from 'animejs/lib/anime.es.js';
import $ from 'jquery';

declare function init_plugins();

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
    public email: string;
    public remember: boolean;
    public returnUrl: string;
    public urlParams: any;
    public logo: string;
    public subLogo: string;
    public languages: Array<any>;
    public selectedLanguage: string;

    constructor(
        private userService: UserService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.logo = LogoImage;
        this.subLogo = SubLogoImage;
        this.selectedLanguage = 'ES';

        this.languages =
            [
                //{ name: 'Català', code: 'CAT' },
                { name: 'Español', code: 'ES' },
                { name: 'English', code: 'EN' }
            ]
    }

    ngOnInit(): void {
        init_plugins();

        this.route.queryParamMap.subscribe(params => this.urlParams = JSON.parse(JSON.stringify(params)).params.params);

        // this.urlParams = this.route.snapshot.queryParams['params'];
        this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/home';

        this.email = sessionStorage.getItem('email') || '';

        if (this.email.length > 1) {
            this.remember = true;
        }

    }

    ngAfterViewInit(){
        
      
        
    }

    public login(form: NgForm) {
        // form.form.value.email = 'ximo@tikblue.com';
        // form.form.value.password = 'vyg989A44,';
        // form.form.controls['email'].setErrors({'incorrect':true})
        // form.form.controls['password'].setErrors({'incorrect':true})
        if (form.invalid) {
            return;
        } else {
            const user = new User(null, null, form.value.email, form.value.password);
            this.userService.login(user, form.value.remember).subscribe(
                () => {

                    if (this.urlParams) {

                        const params = this.urlParams.split('&')

                        let newParams: any = {};

                        for (const param of Object.keys(params)) {
                            if (params[param].split('=')[1].split('%7C')[1]) {
                                let paramSplit = params[param].split('=')[1].split('%7C');
                                newParams[params[param].split('=')[0]] = paramSplit.join('|');
                            } else {
                                newParams[params[param].split('=')[0]] = params[param].split('=')[1];
                            }
                        }

                        this.router.navigate([this.returnUrl], { queryParams: newParams });
                    } else {
                        this.router.navigate([this.returnUrl]);
                    }

                },
                err => Swal.fire('Error al iniciar sesión', err.text, 'error')
            );
        }
    }

    public redirectLocale(lan: string) {
        let baseUrl = window.location.href.split('#')[0];
        if (baseUrl.substr(-4) == '/es/' ||
            baseUrl.substr(-4) == '/ca/' ||
            baseUrl.substr(-4) == '/en/') {
            baseUrl = baseUrl.substr(0, baseUrl.length - 3)
        }
        switch (lan) {
            case 'EN': window.location.href = baseUrl + 'en/#/'; break;
            case 'CAT': window.location.href = baseUrl + 'ca/#/'; break;
            case 'ES': window.location.href = baseUrl + 'es/#/'; break;
        }
    }

    /* Si la pantalla es un movil no aparece el efecto de debajo de los inputs (faltaría ajustarlo si queremos que aparezcan) */
    public isMobile(){
        return window.screen.width <= 400; // 768px portrait
    }
}
