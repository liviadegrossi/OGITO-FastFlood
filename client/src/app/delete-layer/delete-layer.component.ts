import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { OpenLayersService } from '../services/open-layers.service';

@Component({
  selector: 'app-delete-layer',
  templateUrl: './delete-layer.component.html',
  styleUrl: './delete-layer.component.scss',
  standalone: false
})
export class DeleteLayerComponent {

  data = inject(MAT_DIALOG_DATA);
  layerTitle: string = this.data.layerTitle;
  layer = this.layerTitle.toLowerCase()

  constructor(private dialogRef: MatDialogRef<DeleteLayerComponent>, private service: OpenLayersService) {}

  deleteLayer(){

    //Notify the map component to delete the layer
    this.service.notifyDeleteLayer(this.layerTitle);
    this.dialogRef.close()
  }

  close(){
    this.dialogRef.close()
  }

}
