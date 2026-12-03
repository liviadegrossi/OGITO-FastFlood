# OGITO - Open Geospatial Interactive Tool

OGITO is a collaborative mapping and planning application. To support collaborative spatial planning tasks, OGITO is optimised for use on digital map tables. As it is a web application, OGITO can be opened on all devices in the web browser. Touch gestures or pointing devices (e.g. computer mouse) can be used to operate OGITO. The application was originally developed by the [Faculty of Geo-Information Science and Earth Observation (ITC)](https://www.itc.nl/facilities/labs-and-resources/thedisc/) at the [University of Twente](https://www.utwente.nl/en/).

OGITO-FastFlood, an instance of OGITO, is a web application built with [Angular](https://angular.dev/) and [Openlayers](https://openlayers.org). 
The backend mainly consists of three services: GeoTIFF service, Flood extent service and Flood categories services. For the flood simulation, the OGITO-FastFlood makes requests to the FastFlood API . 
<p align="center">
  <img src="https://github.com/liviadegrossi/OGITO-FastFlood/blob/main/img/20250909_OGITO-FastFlood_Software%20Architecture.png" alt="OGITO-FastFlood software achitecture"></br>
  OGITO-FastFlood's software architecture 
</p>

## FastFlood API
The [FastFlood](https://doi.org/10.1016/j.envsoft.2023.105787) is a super-fast flood simulation model that has been developed by [Dr. B. van den Bout](https://research.utwente.nl/en/persons/bastiaan-van-den-bout) at the [Faculty of Geo-Information Science and Earth Observation (ITC)](https://www.itc.nl/) of the [University of Twente](https://www.utwente.nl/en/). The model uses the steady-state principles (a-temporal nature) to simulate the flood extent. The mandatory parameters for the flood simulation are the bounding box of the study area, elevation data source, and elevation data resolution. Additionally, it is possible to define the rainfall event (intensity and duration), infiltration value, land cover coefficients, and physical barriers (i.e., flood mitigation interventations). 

## Requirements
- Web Server (e.g Apache2 or NGINX)
- NodeJS (24.x)
- Python (3.x)
 
## Development Setup
This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 18.2.1. To build and run the project locally, install the [Angular CLI](https://angular.dev/tools/cli). 

For the simulation of the flood extent, the OGITO-FastFlood make requests to the API, which is responsible for retrieving the GeoTIFF file from the FastFlood API and converting the flood level (in meters) to its corresponding RGB value. To run the API, install both [Node.JS](https://nodejs.org/en/download/) and [Python](https://www.python.org/downloads/).

### Dependencies
Once the Angular CLI is installed, run `npm install` to install the dependencies. Some dependencies might not be install due to compatibility issues. In this case, run `npm install --force`.

### Build Application
To build the application for deployment, run `ng build`. The resulting application will be stored in the `dist/browser/` directory. For a production deployment, use the `--prod` flag.

### Development server
Run `ng serve` for a development server. To access the application, open the browser and navigate to `http://localhost:4200/`. If any change is mage in the source files, the application will automatically reload.

## Flood Simulation  
The directory `server` contains a service to retrive and convert the GeoTIFF file corresponding to the flood extent, which was simulated by the FastFlood API. 

The flood extent service uses a Python script to convert the flood level from meters to its corresponding RGB value according to a set of flood categories. To execute the script, the service runs `python [pythom_file] [geotiff_input_file_name] [flood_level_categories]`. Before starting the service, check if the Python command corresponds to the one used in your computer and change it if necessary. 

Similar to the application, run `npm install` to install the dependencies.

To start the service, access the directory and run `node server.js`. The message 'Server is running on port 3000' is shown. 

## Application Configuration
The OGITO-FastFlood has a configuration file (`src/assets/configuration/appsettings.json`) that affects the deployment. The file contains the URLs of the three services available. 
  
|  property | description  |  example |
|---|---|---|
| hostname | URL of the OGITO-FastFlood deplyoment | e.g "http://localhost:4200/" or "https://ogito-fastflood.itc.utwente.nl/" |
| geotiffService | URL of the service to retrieve a GeoTIFF file | e.g "http://localhost:3000/geotiff" or "https://ogito-fastflood.itc.utwente.nl/server/geotiff"  |
| floodExtentService | URL of the service to retrieve a GeoTIFF file from the FastFlood API and convert the flood level from meters to RGB values | e.g. "http://localhost:3000/floodextent/" or "https://ogito-fastflood.itc.utwente.nl/server/floodextent/" |
| floodCategoriesService  | URL of the service to update flood categories of the GeoTIFF file(s) containing the RGB values of the flood level | e.g. "http://localhost:3000/floodCategories" or "https://ogito-fastflood.itc.utwente.nl/server/floodCategories"|
| geotiffFolder | URL path to the folder containing GeoTIFF files | e.g. "/server/geotiff/"

## Acknowledgements
Our thanks goes to [Rosa Aguilar Bolivar](https://github.com/rosaguilar). She implemented the [original OGITO application](https://github.com/rosaguilar/ogito) as part of her PhD thesis at the Faculty of Geo-Information Science and Earth Observation (ITC) of the University of Twente (NL).  
[Original publication on the concepts and work behind OGITO](https://doi.org/10.1016/j.compenvurbsys.2020.101591)

