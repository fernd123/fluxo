import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

// Services
import {
    ApiService,
    UserService,
    GlobalService,
    DashboardService,
    SettingsService,
    FileUtiles,
    AlertService,
    SidebarService,
    LoginGuardGuard,
    VerifyTokenGuard,
    SpinnerService,
    DataSourceService,
    GlobalFiltersService,
    GlobalIndicatorService,
    QueryBuilderService,
    ChartUtilsService,
    GroupService,
    ColumnUtilsService,
    MapUtilsService,
    UploadFileService,
    DateUtils,
    AddTableService,
    StyleService,
    MailService,
    StyleProviderService,
    SidebarUploadService
} from './service.index';


@NgModule({
    declarations: [],
    imports: [
        CommonModule
    ],
    providers: [
        ApiService,
        UserService,
        GlobalService,
        LoginGuardGuard,
        VerifyTokenGuard,
        DashboardService,
        SettingsService,
        FileUtiles,
        ChartUtilsService,
        SidebarService,
        AlertService,
        SpinnerService,
        DataSourceService,
        GroupService,
        GlobalFiltersService,
        GlobalIndicatorService,
        QueryBuilderService,
        ColumnUtilsService,
        MapUtilsService,
        UploadFileService,
        DateUtils,
        AddTableService,
        StyleService,
        MailService,
        StyleProviderService,
        SidebarUploadService
    ]
})
export class ServicesModule { }

