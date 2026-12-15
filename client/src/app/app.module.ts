import { BrowserModule, HammerModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { AppRoutingModule } from './app-routing.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DemoMaterialModule } from './material-module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { SimulateFloodComponent } from './simulate-flood/simulate-flood.component';
import { CalibrateModelComponent } from './calibrate-model/calibrate-model.component';
import { RainfallEventComponent } from './rainfall-event/rainfall-event.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { HomeComponent } from './home/home.component';
import { AppComponent } from './app.component';
import { MapComponent } from './map/map.component';
import { ToolbarComponent } from './toolbar/toolbar.component';
import { MitigationMeasureComponent } from './mitigation-measure/mitigation-measure.component';
import { MitigationMeasurePropertiesComponent } from './mitigation-measure-properties/mitigation-measure-properties.component';
import { LayerPanelComponent } from './layer-panel/layer-panel.component';
import { ElevationComponent } from './elevation/elevation.component';
import { ElevationDialogComponent } from './elevation/elevation-dialog/elevation-dialog.component';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { DeleteLayerComponent } from './delete-layer/delete-layer.component';
import { CompareScenariosComponent } from './compare-scenarios/compare-scenarios.component';
import { FloodCategoriesComponent } from './flood-categories/flood-categories.component';
import { ExportLayerComponent } from './export-layer/export-layer.component';
import { API_BASE_URL } from './config/api-config.token';
import { environment } from '../environments/environment';


@NgModule({
  declarations: [
    AppComponent,
    MapComponent,
    HomeComponent,
    LayerPanelComponent,
    MitigationMeasureComponent,
    ToolbarComponent,
    MitigationMeasurePropertiesComponent,
    SimulateFloodComponent,
    CalibrateModelComponent,
    RainfallEventComponent,
    ElevationComponent,
    ElevationDialogComponent,
    DeleteLayerComponent,
    CompareScenariosComponent,
    FloodCategoriesComponent,
    ExportLayerComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    DemoMaterialModule,
    FormsModule,
    HammerModule,
    ReactiveFormsModule,
    RouterModule,
    MatDialogModule,
    MatIconModule,
    MatFormFieldModule,
    MatTabsModule,
    MatInputModule,
    MatListModule,
    MatButtonModule, 
  ],
  providers: [LayerPanelComponent, provideHttpClient(withInterceptorsFromDi()), { provide: API_BASE_URL, useValue: environment.apiBaseUrl }],
  bootstrap: [AppComponent]
})
export class AppModule { }
