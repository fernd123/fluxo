import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable, Output, EventEmitter } from '@angular/core';
import { SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, mergeMap } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { AlertService } from '../alerts/alert.service';
import { ApiService } from './api.service';
import { GlobalService } from './global.service';

@Injectable()
export class DashboardService extends ApiService {

    
    constructor(protected http: HttpClient,
        private router: Router,
        private globalService: GlobalService,
        private alertService: AlertService) {
        super(http);
    }

    private route = '/dashboard/';
    private routeDataManager = '/database-manager';

    public _notSaved = new BehaviorSubject<boolean>(false); // [{ display_name: { default: '' }, fluxo-columns: [] }] --> just in case
    public notSaved = this._notSaved.asObservable();
    public dialogEvent: EventEmitter<void> = new EventEmitter<void>();

    getDashboards(): Observable<any> {
        return this.get(this.route);
    }

    getDashboard(id): Observable<any> {
        return this.get(`${this.route}${id}`);
    }

    addNewDashboard(dashboard): Observable<any> {
        return this.post(this.route, dashboard);
    }

    updateDashboard(id, body): Observable<any> {
        return this.put(`${this.route}${id}`, body);
    }

    deleteDashboard(id): Observable<any> {
        return this.delete(`${this.route}${id}`);
    }

    setFavorite(id, body) {
        return this.put(`${this.route}setFavorite/${id}`, body);
    }

    executeQuery(body): Observable<any> {
        return this.post(`${this.route}query`, body);
    }

    executeSqlQuery(body): Observable<any> {
        return this.post(`${this.route}sql-query`, body);
    }
    executeView(body): Observable<any> {
        return this.post(`${this.route}view-query`, body);
    }

    getBuildedQuery(body): Observable<any> {
        return this.post(`${this.route}getQuey`, body);
    }

    getDashboardImage(imageName): Observable<any> {
        //return this.get(`${this.route}dashboard-img/${imageName}`);
        return this.get(`${this.route}dashboard-img/${imageName}`);
    }

    public getImage(imageName: string): any {
        return this.getImg(`${this.route}dashboard-img/${imageName}`);
    }

    cleanCache(body): Observable<any> {
        return this.post(`${this.route}clean-refresh`, body);
    }

    /** Change the user profile image */
    changeImage(file: File, id: string, from?: string) {
        const params = { file, id, from };
        this.globalService.uploadFile(params)
            .then((res: any) => {
                if (from === 'dashboard') {
                    location.reload(); // Recargamos la página para que se aplique los cambios
                }
            }).catch((err) => {
                this.alertService.addError(err)
            });
    }

    deleteImage(id: string){
        return this.post(`${this.route}delete-img/${id}`, {});
    }

    public triggerDialog(): void {
        this.dialogEvent.emit();
      }

}
