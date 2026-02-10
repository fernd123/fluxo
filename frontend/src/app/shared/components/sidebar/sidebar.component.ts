import { DashboardService } from "./../../../services/api/dashboard.service";
import { Component, HostListener, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { User } from "@fluxo/models/model.index";
import { ToolbarModule } from 'primeng/toolbar';
import {
  SidebarService,
  UserService,
  AlertService,
  DataSourceService,
  StyleProviderService,
  SidebarUploadService,
} from "@fluxo/services/service.index";
import { LogoSidebar } from "@fluxo/configs/index";
import Swal, { SweetAlertOptions } from "sweetalert2";
import {
  FluxoDialogCloseEvent,
  FluxoDialogController,
} from "../shared-components.index";
import * as _ from "lodash";

@Component({
  selector: "app-sidebar",
  templateUrl: "./sidebar.component.html",
  styleUrls: ["./sidebar.component.scss"],
})
export class SidebarComponent implements OnInit {
  dataSourceMenu: any[] = [];

  showConfig = false;
  showData = false;
  showProfile = false;

  constructor(
    public router: Router,
    private sidebarService: SidebarService,
    private dashboardService: DashboardService,
    private userService: UserService,
    private styleProviderService: StyleProviderService,
  ) {}

  ngOnInit() {
    this.sidebarService.currentDatasources.subscribe(
      (d) => (this.dataSourceMenu = d),
    );
  }

  toggleConfig(e: MouseEvent) {
    e.stopPropagation();
    this.showConfig = !this.showConfig;
    this.showData = false;
    this.showProfile = false;
  }
  toggleData(e: MouseEvent) {
    e.stopPropagation();
    this.showData = !this.showData;
    this.showConfig = false;
    this.showProfile = false;
  }
  toggleProfile(e: MouseEvent) {
    e.stopPropagation();
    this.showProfile = !this.showProfile;
    this.showConfig = false;
    this.showData = false;
  }

  @HostListener("document:click")
  closeAll() {
    this.showConfig = this.showData = this.showProfile = false;
  }

  goToDataSource(item) {
    this.styleProviderService.setDefaultBackgroundColor();
    this.router.navigate(["/data-source", item._id]);
  }

  logout() {
    this.userService.logout();
  }
}
