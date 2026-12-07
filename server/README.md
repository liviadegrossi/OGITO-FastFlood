### INTRODUCTION
## What is OGITO-FastFlood-API

OGITO-FastFlood-API is a REST API built for simulating flood scenarios and processing and manipulating the resulting raster data (i.e., GeoTIFF file). Instead of maintaining separate services for the simulation of flood extent and processing the resulting GeoTIFF file, the OGITO-FastFlood enables: the simulation of flood scenarios, the conversion of water depth (in meters) to RGB based on a set of flood categories, the establishment of new flood categories, and the storage and manipulation of geospatial data (i.e., GeoTIFF file). For the simulation of flood scenarios, n this first version, the OGITO-FastFlood-API allows the simulation of flood scenarios using the external [FastFlood API](https://fastflood.org/documentation/api). 

The OGITO-FastFlood-API contains 4 endpoints:

|  endpoint | description  |  example |
|---|---|---|
| /simulateFloodExtent | Simulate the flood extent for a given area (bounding box) using the FastFlood API | e.g. "http://localhost:3000/simulateFloodExtent" |
| /retrieveGeotiffFile | Retrieve the resulting GeoTIFF file containing the water depth from the FastFlood API and convert it from meters to RGB | e.g. "http://localhost:3000/retrieveGeotiffFile" |
| /convertFloodCategories | Convert the flood categories of an existing GeoTIFF file  | e.g. "http://localhost:3000/convertFloodCategories" |
| /floodextent | Serve the GeoTIFF file  | e.g. "http://localhost:3000/floodextent" |


## FastFlood API
The [FastFlood](https://doi.org/10.1016/j.envsoft.2023.105787) is a super-fast flood simulation model that has been developed by [Dr. B. van den Bout](https://research.utwente.nl/en/persons/bastiaan-van-den-bout) at the [Faculty of Geo-Information Science and Earth Observation (ITC)](https://www.itc.nl/) of the [University of Twente](https://www.utwente.nl/en/). The model uses the steady-state principles (a-temporal nature) to simulate the flood extent. The mandatory parameters for the flood simulation are the bounding box of the study area, elevation data source, and elevation data resolution. Additionally, it is possible to define the rainfall event (intensity and duration), infiltration value, land cover coefficients, and physical barriers (i.e., flood mitigation interventations). 

The FastFlood API allows users to run the FastFlood simulation model by sending a request that includes the bounding box of the study area, resolution, return period, and scenario. The API processes the request and returns links to the generated output files (i.e., flood depth, velocity, discharge, and terrain rasters). In the first version of the OGITO-FastFlood-API, the automatic setup option, which configures most inputs, is selected because it allows simulations to run faster. A typical JSON request contains the following parameters:

```
{
  "autohazard": {
    "bbox": [ // model area bounding box
      -6827737.551573,
      1722546.650921,
      -6822960.237306,
      1714291.451866
    ],
    "resolution": "medium", // low, medium, or high
    "return_period": "50", // flood return period in years
    "scenario": "flashfloodfluvialflood" // hazard scenario type
  }
}
```

The self-documentation of the FastFlood API is available [here](https://webapp-prod-fastflood.azurewebsites.net/docs#/model/run_model_v1_model_run_and_wait_post)

## Requirements

To run the OGITO-FastFlood API, users require:

- **Node.js 24.x** to run the TypeScript entry point (`server.ts`) and the Express API.
- **Python 3** and `pip` to convert GeoTIFF water-depth data to RGB.
- **FastFlood API access** to simulate flood extents or retrieve protected FastFlood results. You need a valid API key for these operations.

## Configuration

Create a `server/.env` file before starting the server:

```env
FASTFLOOD_API_URL=https://your-fastflood-api-endpoint
FASTFLOOD_API_KEY=your-fastflood-api-key
BASE_URL=http://localhost:3000
```

Replace the FastFlood placeholders with the endpoint and key supplied for your account. `BASE_URL` is the externally reachable base URL used when the API returns links to generated flood-extent files; use the URL that clients can access if they are not running on the same machine. `PORT` is optional and defaults to `3000`.

Do not commit `.env` or put real credentials in documentation or source control. The API URL and key are needed for FastFlood operations; `BASE_URL` is needed for API responses that link to generated files.

## Install and run

<!-- The Python conversion service invokes the interpreter at `server/.venv/bin/python`. Use a macOS or Linux environment with this virtual-environment layout. Python dependencies are pinned in `requirements.txt`; GeoTIFF conversion requires the `geotiff` working directory to exist in the server directory. -->

<!-- The flood extent service uses a Python script to convert the flood level from meters to its corresponding RGB value according to a set of flood categories. To execute the script, the service runs `python [pythom_file] [geotiff_input_file_name] [flood_level_categories]`. Before starting the service, check if the Python command corresponds to the one used in your computer and change it if necessary. 

Similar to the application, run `npm install` to install the dependencies.

To start the service, access the directory and run `node server.ts`. The message 'Server is running on port 3000' is shown.  -->


From the repository root, install the Node.js and Python dependencies and create the output directory:

```sh
cd server
npm ci
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
mkdir -p geotiff
```

After creating and populating `server/.env`, start the API from the `server` directory:

```sh
node server.ts
```

The server listens on port `3000` by default. To use a different port, set `PORT` in the shell before starting the process (for example, `PORT=3001 node server.ts`); setting it in `.env` does not affect the port because it is read before that file is loaded. The server logs the port when it starts. Check that it is responding with:

```sh
curl http://localhost:3000/healthycheck
```

The health endpoint should return HTTP `200` with `{"message":"Server is healthy"}`. Keep the server running in the terminal while sending requests to its API endpoints. Files generated by the service are stored in `server/geotiff/`; they are runtime output and should not be committed.
