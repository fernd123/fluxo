import { GroupService } from './../../../services/api/group.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService, DashboardService, SidebarService, StyleProviderService, SidebarUploadService } from '@fluxo/services/service.index';
import { FluxoDialogController, FluxoDialogCloseEvent, FluxoDialog } from '@fluxo/shared/components/shared-components.index';
import { IGroup } from '@fluxo/services/api/group.service';
import Swal from 'sweetalert2';
import * as _ from 'lodash';
import anime from 'animejs/lib/anime.es.js';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
    public dashController: FluxoDialogController;
    public dss: any[];
    public dashboards = {
        publics: [],
        privats: [],
        grups: [],
        shared: [],
        favorites: []
    };
    public visibleDashboards = {
        publics: [],
        privats: [],
        grups: [],
        shared: [],
        favorites: []
    }
    public selectedTag: any;

    public groups: IGroup[] = [];
    public isAdmin: boolean;
    public toLitle: boolean = false;
    public tags: Array<any> = [];
    public grups: Array<any> = [];
    public isObserver: boolean = false;

    public noTagLabel = $localize`:@@NoTag:Sin Etiqueta`;
    public AllTags = $localize`:@@AllTags:Todos`;
    public showNoResults: boolean = false;

    constructor(
        private dashboardService: DashboardService,
        private sidebarService: SidebarService,
        private router: Router,
        private alertService: AlertService,
        private groupService: GroupService,
        private stylesProviderService: StyleProviderService,
        private sidebarUploadService: SidebarUploadService
    ) {
        this.sidebarService.getDataSourceNames();
        this.sidebarService.getDataSourceNamesForDashboard();
        this.stylesProviderService.setStyles(this.stylesProviderService.generateDefaultStyles())

        if (window.innerWidth < 1000) {
            this.toLitle = true;
        }

    }

    public ngOnInit() {
        this.init();
        this.ifAnonymousGetOut();
        this.dashboardService.dialogEvent.subscribe(() => {
            this.initDialog();
        });
    }

    public ngAfterViewInit() {
        // Para darle apariencia de botón, modificamos el título
        /*let title = document.getElementById("home_new_dashboard");
        title.style.color = "white";
        title.parentElement.parentElement.style.boxShadow = "8px 5px 3px #242a33";
        title.parentElement.parentElement.style.background = "#c3c7cc";*/
        var ball = anime({
            targets: '.right-side-toggle-no-rotate',
            translateY: '10vh',
            duration: 500,
            loop: true,
            direction: 'alternate',
            easing: 'easeInCubic',
            autoplay: false
        });
        ball.play();
    }

    private init() {

        this.initDatasources();
        this.initDashboards();
    }

    private setIsObserver = async () => {
        this.groupService.getGroupsByUser().subscribe(
            res => {
                const user = sessionStorage.getItem('user');
                const userID = JSON.parse(user)._id;
                this.grups = res;
                this.isObserver = this.grups.filter(group => group.name === 'RO' && group.users.includes(userID)).length !== 0
            },
            (err) => this.alertService.addError(err)
        );
    }

    private ifAnonymousGetOut(): void {
        const user = sessionStorage.getItem('user');
        const userName = JSON.parse(user).name;

        if (userName === 'fluxoanonim' || userName === 'RO') {
            this.router.navigate(['/login']);
        }
    }

    private initDatasources(): void {
        this.sidebarService.currentDatasourcesDB.subscribe(
            data => this.dss = data,
            err => this.alertService.addError(err)
        );
    }

    private initDashboards(): void {
        this.dashboardService.getDashboards().subscribe(
            res => {
                this.dashboards.privats = res.dashboards.sort((a, b) => (a.config.title > b.config.title) ? 1 : ((b.config.title > a.config.title) ? -1 : 0));
                this.dashboards.publics = res.publics.sort((a, b) => (a.config.title > b.config.title) ? 1 : ((b.config.title > a.config.title) ? -1 : 0));
                this.dashboards.grups = res.group.sort((a, b) => (a.config.title > b.config.title) ? 1 : ((b.config.title > a.config.title) ? -1 : 0));
                this.dashboards.shared = res.shared.sort((a, b) => (a.config.title > b.config.title) ? 1 : ((b.config.title > a.config.title) ? -1 : 0));
                // Favorites
                this.dashboards.favorites = res.favorites.sort((a, b) => (a.config.title > b.config.title) ? 1 : ((b.config.title > a.config.title) ? -1 : 0));


                this.groups = _.map(_.uniqBy(res.group, 'group._id'), 'group');

                this.isAdmin = res.isAdmin;

                /**Get unique tags */
                this.tags = Array.from(new Set([].concat.apply([], [...this.dashboards.privats, this.dashboards.publics, this.dashboards.grups, this.dashboards.shared, this.dashboards.favorites])
                    .map(db => db.config.tag))).sort();
                this.tags = this.tags.map(tag => { return { value: tag, label: tag } })
                this.tags.unshift({ label: this.noTagLabel, value: 0 });
                this.tags.push({ label: this.AllTags, value: 1 });
                this.tags = this.tags.filter(tag => tag.value !== null);
                sessionStorage.setItem('tags', JSON.stringify(this.tags));
                this.filterDashboards({ label: this.AllTags, value: 1 });

                this.setIsObserver();
            },
            err => this.alertService.addError(err)
        );
    }

    public initDialog(): void {
        this.dashController = new FluxoDialogController({
            params: { dataSources: this.dss },
            close: (event, response) => {
                if (!_.isEqual(event, FluxoDialogCloseEvent.NONE)) {
                    this.initDashboards();
                    this.goToDashboard(response);
                }
                this.dashController = undefined;
            }
        });
    }

    public setFavoriteDashboard(event: Event, dashboard: any, type: string, index: number) {
        event.stopPropagation();
        let favoriteV = this.visibleDashboards[type][index].config.favorite;
        if (favoriteV === undefined) this.visibleDashboards[type][index].config.true;
        const body = { favorite: favoriteV === undefined ? true : !favoriteV };
        this.dashboardService.setFavorite(dashboard._id, body).subscribe(
            (res: any) => {
                this.visibleDashboards[type][index].config.favorite = body.favorite;
                // Hay que moverlo o quitarlo de favoritos
                let foundInFavs = false;
                this.visibleDashboards["favorites"].forEach((elem, index) => {
                    if (elem.config.title == dashboard.config.title) {
                        this.visibleDashboards["favorites"].splice(index, 1);
                        foundInFavs = true;
                        // Hago esta pirula porque los nombres son diferentes... arreglarlo. lo hizo el del codigo original
                        if (dashboard.config.visible == 'private') {
                            this.visibleDashboards['privats'][index].config.favorite = body.favorite;
                        } else {
                            this.visibleDashboards[dashboard.config.visible][index].config.favorite = body.favorite;
                        }
                        // Si lo desmarcamos desde favoritos, hay que desmarcarlo de su grupo
                    }
                });


                if (!foundInFavs) {
                    this.visibleDashboards["favorites"].unshift(dashboard);
                }
                this.alertService.addSuccess($localize`:@@dahsboardSaved:Informe guardado correctamente`);
            },
            err => {
                this.alertService.addError(err);
            }
        );
    }

    public deleteDashboard(event, dashboard): void {
        event.stopPropagation();
        let text = $localize`:@@deleteDashboardWarning: Estás a punto de borrar el informe: `;
        Swal.fire({
            title: $localize`:@@Sure:¿Estás seguro?`,
            text: `${text} ${dashboard.config.title}`,
            icon: 'warning',
            showCancelButton: true,
            showClass: {
                popup: 'animated fadeInDown faster',
                icon: 'animated heartBeat delay-1s'
            },
            hideClass: {
                popup: 'animated fadeOutUp faster',
            },
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: $localize`:@@ConfirmDeleteModel:Confirmar`,
            cancelButtonText: $localize`:@@DeleteGroupCancel:Cancelar`,
        }).then(borrado => {
            if (borrado.value) {
                this.dashboardService.deleteDashboard(dashboard._id).subscribe(
                    () => {
                        Swal.fire($localize`:@@Deleted:¡Eliminado!`, $localize`:@@DashboardDeletedInfo:Informe eliminado correctamente.`, 'success');
                        this.initDashboards();
                        this.sidebarUploadService.uploadDirectAccess = true;
                        this.sidebarUploadService.uploadDirectAccessEmitter.next(this.sidebarUploadService.uploadDirectAccess);
                    }, err => this.alertService.addError(err)
                );
            }
        });

        // this.globalIndicatorService.reloadGlobalIndicator = true;
        //this.globalIndicatorService.reloadGlobalIndicatorEmitter.next(this.globalIndicatorService.reloadGlobalIndicator);
    }

    public goToDashboard(dashboard): void {
        if (dashboard) {
            this.router.navigate(['/dashboard', dashboard._id]);
        } else {
            this.alertService.addError($localize`:@@ErrorMessage:Ha ocurrido un error`);
        }
    }

    public getGroupsNamesByDashboard(group: any[]): string {
        return group.map((elem: any) => elem.name).join(' , ');
    }

    public filterDashboards(tag: any) {
        this.selectedTag = tag.value;
        if (tag.value === 0) tag.value = null;
        if (tag.value === 1) this.visibleDashboards = _.cloneDeep(this.dashboards);
        else {
            this.visibleDashboards.publics = this.dashboards.publics.filter(db => db.config.tag === tag.value);
            this.visibleDashboards.shared = this.dashboards.shared.filter(db => db.config.tag === tag.value);
            this.visibleDashboards.grups = this.dashboards.grups.filter(db => db.config.tag === tag.value);
            this.visibleDashboards.privats = this.dashboards.privats.filter(db => db.config.tag === tag.value);
            this.visibleDashboards.favorites = this.dashboards.favorites.filter(db => db.config.tag === tag.value);
        }
    }

    public setPanelStyle(dashboard: any) {
        let backgroundColor = dashboard?.config?.styles?.backgroundColor;
        let color = dashboard?.config?.styles?.filters?.fontColor;

        let styles = { "background-color": backgroundColor === '#fff' ? 'white' : backgroundColor, "color": color };

        return styles;
    }

    public getStarClass(type, index: number) {
        let favoriteV = this.visibleDashboards[type][index].config.favorite;
        return favoriteV === undefined || !favoriteV ? 'fa fa-star-o' : 'fa fa-star';
    }

    public searchDashboard(value: string) {
        value = value.toLowerCase();
        this.showNoResults = false;
        if (value === "") this.visibleDashboards = _.cloneDeep(this.dashboards);
        else {
            this.visibleDashboards.publics = this.dashboards.publics.filter(db => db?.title?.toLowerCase().includes(value));
            this.visibleDashboards.shared = this.dashboards.shared.filter(db => db?.config?.title.toLowerCase().includes(value));
            this.visibleDashboards.grups = this.dashboards.grups.filter(db => db?.config?.title.toLowerCase().includes(value));
            this.visibleDashboards.privats = this.dashboards.privats.filter(db => db?.config?.title.toLowerCase().includes(value));
            this.visibleDashboards.favorites = this.dashboards.favorites.filter(db => db?.config?.title.toLowerCase().includes(value));

            if (this.visibleDashboards.publics.length == 0 && this.visibleDashboards.shared.length == 0 && this.visibleDashboards.grups.length == 0 && this.visibleDashboards.privats.length == 0) {
                this.showNoResults = true;
            }
        }
    }
}