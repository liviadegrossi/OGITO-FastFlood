# Installation and Setup Guide

The frontend of the OGITO-FastFlood was developed using [Angular](https://angular.dev/) (version 19) and [Openlayers](https://openlayers.org). To install and run the application, please follow the instructions detailed below.

## Prerequisites
1. Angular 19.2

## Development Setup
To build and run the project, install the [Angular framework](https://v19.angular.dev/installation). 

### Dependencies
Once Angular is installed, run `npm install` to install the project's dependencies. Due to compatibility issues, some dependencies might not be install. To force the installation of such dependencies, run `npm install --force`.

### Development server
Run `ng serve` for a development server. To access the application, open the browser and navigate to `http://localhost:4200/`. If any change is mage in the source files, the application will automatically reload.

### Build Application
To build the application for deployment, run `ng build`. The resulting application will be stored in the `dist/browser/` directory. For a production deployment, use the `--prod` flag.

## Application Configuration
The OGITO-FastFlood has a configuration file (`src/assets/configuration/appsettings.json`) that affects the deployment. The file contains the URLs of the endpoints available at the [OGITO-FastFlood-API](https://github.com/liviadegrossi/OGITO-FastFlood/tree/main/server). 
  
|  property | description  |  example |
|---|---|---|
| hostname | URL of the OGITO-FastFlood deplyoment | e.g "http://localhost:4200/" | 
<!-- or "https://ogito-fastflood.itc.utwente.nl/" | -->
| floodExtent | URL of the service to retrieve a GeoTIFF file | e.g "http://localhost:3000/floodExtent" |
<!-- or "https://ogito-fastflood.itc.utwente.nl/server/geotiff"  | -->
| retrieveGeotiffFile | URL of the service to retrieve a GeoTIFF file from the FastFlood API and convert the water depth from meters to RGB values | e.g. "http://localhost:3000/retrieveGeotiffFile" |
<!-- or "https://ogito-fastflood.itc.utwente.nl/server/floodextent/" | -->
| convertFloodCategories  | URL of the service to update flood categories of the GeoTIFF file(s) containing the RGB values of the water depth | e.g. "http://localhost:3000/convertFloodCategories" 
<!-- or "https://ogito-fastflood.itc.utwente.nl/server/floodCategories"| -->
| simulateFloodExtent | URL of the service to simulate the flood extent using the FastFlood API | e.g. "http://localhost:3000/simulateFloodExtent"

# Technologies

![Angular](https://angular.dev/)
![OpenLayers](https://openlayers.org)