import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { UserService } from '../api/user.service';
import { User } from '@fluxo/models/model.index';
import { of } from 'rxjs';

@Injectable()
export class LoginGuardGuard implements CanActivate {

    constructor(public userService: UserService,
        public router: Router) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        debugger;
        if (this.userService.isLogged()) {
            return true;
        } else {
            const user = new User(null, null, "root", "default");
            this.userService.login(user, true).subscribe(
                () => {
                        //this.router.navigate([this.returnUrl]);
                        this.router.navigate([state.url]);
                        return of(true); 
                });
            this.router.navigate(['/login'], { queryParams: { returnUrl: state.url.split('?')[0], params: state.url.split('?')[1] } });
            return false;
        }
    }
}
