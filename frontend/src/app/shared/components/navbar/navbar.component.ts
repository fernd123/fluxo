import { Component, OnInit } from '@angular/core';
import { UserService } from '@fluxo/services/service.index';
import { User } from '@fluxo/models/model.index';

@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

    user: User;

    constructor(
        public _userService: UserService
    ) {}

    ngOnInit() {
        this.user = this._userService.user;
    }

}
