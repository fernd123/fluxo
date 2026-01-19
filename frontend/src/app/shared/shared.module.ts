import { NgModule } from '@angular/core';

// Module
import { CoreModule } from '../core/core.module';
import { PipesModule } from './pipes/pipes.module';

// Directives
import { FocusOnShowDirective } from './directives/autofocus.directive';

// Components
import {
    FluxoPageDialogComponent,
    FluxoDialogComponent,
    NavbarComponent,
    SidebarComponent,
    FluxoContextMenuComponent,
    FluxoInputComponent,
    FluxoDatePickerComponent
} from './components/shared-components.index';

@NgModule({
    declarations: [
        FluxoPageDialogComponent,
        NavbarComponent,
        SidebarComponent,
        FluxoDialogComponent,
        FluxoDialogComponent,
        FluxoContextMenuComponent,
        FluxoInputComponent,
        FocusOnShowDirective,
        FluxoDatePickerComponent
    ],
    imports: [
        CoreModule,
        PipesModule
    ],
    exports: [
        FluxoPageDialogComponent,
        NavbarComponent,
        SidebarComponent,
        FluxoDialogComponent,
        PipesModule,
        FluxoDialogComponent,
        FluxoContextMenuComponent,
        FluxoInputComponent,
        FocusOnShowDirective,
        FluxoDatePickerComponent
    ]
})
export class SharedModule {}
