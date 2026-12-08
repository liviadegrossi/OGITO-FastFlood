import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-flood-categories',
  templateUrl: './flood-categories.component.html',
  styleUrl: './flood-categories.component.scss',
  standalone: false
})

export class FloodCategoriesComponent {

  constructor(public dialogRef: MatDialogRef<FloodCategoriesComponent>){}

  onSave(){
    // Retrieve the values of the flood categories from the input elements
    const category1 = (document.getElementById('category1') as HTMLInputElement).valueAsNumber;
    const category2 = (document.getElementById('category2') as HTMLInputElement).valueAsNumber;
    const category3 = (document.getElementById('category3') as HTMLInputElement).valueAsNumber;
    const category4 = (document.getElementById('category4') as HTMLInputElement).valueAsNumber;
    const category5 = (document.getElementById('category5') as HTMLInputElement).valueAsNumber;

    // Close the dialog and pass the retrieved values back to the map component
    this.dialogRef.close({
      'category1': category1,
      'category2': category2,
      'category3': category3,
      'category4': category4,
      'category5': category5
    });
  }

  closeDialog(){
    this.dialogRef.close();
  }

}
