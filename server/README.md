### INTRODUCTION
## What is OGITO-FastFlood-API

OGITO-FastFlood-API is a REST API built for simulating flood scenarios and processing and manipulating the resulting raster data (i.e., GeoTIFF file). Instead of maintaining separate services for the simulation of flood extent and processing the resulting GeoTIFF file, the OGITO-FastFlood enables: the simulation of flood scenarios, the conversion of flood level in meters to RGB, the establishment of new flood categories, and the storage and manipulation of geospatial data (i.e., GeoTIFF file).

In this first version, the OGITO-FastFlood-API allows the simulation of flood scenarios using the external [FastFlood API](https://fastflood.org/documentation/api). [FastFlood](https://doi.org/10.1016/j.envsoft.2023.105787) is a super-fast flood simulation model developed by [Dr. B. van den Bout](https://research.utwente.nl/en/persons/bastiaan-van-den-bout) at the [Faculty of Geo-Information Science and Earth Observation (ITC)](https://www.itc.nl/) of the [University of Twente](https://www.utwente.nl/en/). The model uses steady-state principles (a-temporal nature) to simulate the flood extent. The mandatory parameters for the flood simulation are the bounding box of the study area, elevation data source, and elevation data resolution. Additionally, it is possible to define the rainfall event (intensity and duration), infiltration rate, land-cover coefficients, and physical barriers (i.e., flood-mitigation interventions). 

<!-- Documentation FastFlood API:  https://webapp-prod-fastflood.azurewebsites.net/docs#/model/run_model_v1_model_run_and_wait_post -->


<!-- ### Requirements

The OGITO-FastFlood API was developed using 

The `server` directory contains the endpoints to simulate flood scenarios, using the FastFlood API, retrieve the resulting GeoTIFF file, and converting it from the flood level in meters to RGB. 


### Installation

To run the OGITO-FastFlood API, install all the dependencies using the command `npm install`. To start the server, access the directory and run `node server.js`. If the server starts correctly, the message "Sever is running on port 3000" is shown. -->

<!-- 
Basic GeoJSON body request
`{
  "autohazard": {
    "bbox": [
      -6827737.551573,
      1722546.650921,
      -6822960.237306,
      1714291.451866
    ],
    "resolution": "medium",
    "return_period": "50",
    "scenario": "flashfloodfluvialflood"
  }
}`

 -->