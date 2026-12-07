import { type Request, type Response, type NextFunction } from 'express';
import fs from "fs";
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLOOD_LAYER_NAME_REGEX, GEOTIFF_FILE_NAME_REGEX } from '../constants';
import { validateAscendingCategoriesValues, validateCategoriesValues } from '../utils/utils';

// export function logTestingRequest(req: Request, _res: Response, next: NextFunction) {

//     const requestBody = req.body;

//     if (requestBody.number === 0) {
//         console.log('Missing "number" field in request body');
//         return _res.status(400).json({
//             status_code: 400,
//             message: "Missing 'number' field in request body.",
//             error: {
//                 details: "The request body must contain a 'number' field."
//             }   
//         });
//     }

//     console.log('Request received at /testing endpoint');
//     next();

// }

// Validate the bounding box coordinates
export function validateBBOX(request: Request, _response: Response, next: NextFunction) {

    const bbox: number[] = Array.from(Object.values(request.body.bbox));

    // Check if the bbox array has exactly 4 coordinates
    if(bbox.length !== 4){
        return _response.status(400).json({
            status_code: 400,
            message: "Invalid number of coordinates in bbox",
            error: {
                details: "Four coordinates must be provided"
            }
        });
    }

    // Check whether the bbox coordinates are numbers
    if(!bbox.every((coordinate) => typeof coordinate === 'number')) {
        return _response.status(400).json({
            status_code: 400,
            message: "Coordinates are not number",
            error: {
                details: "The coordinates must be numbers"
            }
        });
    }

    // Check whether the coordinates correspond to a valid bounding box (minX, minY, maxX, maxY)
    if(bbox[0] > bbox[2] || bbox[1] > bbox[3]) { 
        return _response.status(400).json({
            status_code: 400,
            message: "Invalid bounding box coordinates",
            error: {
                details: "The bounding box coordinates are not valid"
            }
        });
    }

    next();
}

// Validate the URL used to retrieve the GeoTIFF file
export function validateGeotiffUrl(request: Request, _response: Response, next: NextFunction) {

    const geotiffURL = request.body.url;

    // Check if the provided URL is not undefined or empty
    if(geotiffURL === undefined || geotiffURL === '' || typeof geotiffURL !== 'string') {
        return _response.status(400).json({
            status_code: 400,
            message: "The geoTIFF URL is not valid",
            error: {
                details: "The geoTIFF URL is undefined or empty"
            }
        })
    }

    next();
}

// CHECK FOR CORRECTNESS 
export function validateLayer(request: Request, _response: Response, next: NextFunction) {

    const layerUniqueSuffix = request.body.layer;

    // Check if the provided layer is not undefined or empty
    if(layerUniqueSuffix === undefined || layerUniqueSuffix === '' || typeof layerUniqueSuffix !== 'string') {
        return _response.status(400).json({
            status_code: 400,
            message: "The layer is not valid",
            error: {
                details: "The layer is undefined or empty"
            }
        })
    }

    // Check if the provided file name matches the expected pattern
    if (!GEOTIFF_FILE_NAME_REGEX.test(layerUniqueSuffix)) { 
        return _response.status(400).json({
            status_code: 400,
            message: "The layer title is not valid",
            error: {
                details: "The layer title must start with 'whout' and end with '.tif'"
            }
        })
    }

    next();
}

// Validate the flood categories values 
export function validateFloodCategories(request: Request, _response: Response, next: NextFunction) {

    const floodCategories = Object.values(request.body.categories);

    // Check if the flood categories array has exactly 5 values
    if(floodCategories.length !== 5) {  
        return _response.status(400).json({
            status_code: 400,
            message: "Invalid number of flood categories.",
            error: {
                details: "The number of flood categories must be an array of 5 finite numbers."
            }
        });
    }

    // Check whether the flood categories are finite numbers
    if(!validateCategoriesValues(floodCategories)) {
        return _response.status(400).json({
            status_code: 400,
            message: "Invalid type of flood categories.",
            error: {
                details: "The flood categories are not 5 finite numbers."
            }
        });
    }

    // Check whether the flood categories are in ascending order
    if(!validateAscendingCategoriesValues(floodCategories as number[])) {
        return _response.status(400).json({
            status_code: 400,
            message: "Invalid order of flood categories.",
            error: {
                details: "The flood categories are not in ascending order."
            }
        });
    }

    next();
}

// Check if the provided file name is valid and matches the expected pattern
export function validateGeoTIFFFileName(request: Request, _response: Response, next: NextFunction) {
    
    const fileName = request.body.file;

    if(typeof fileName !== 'string' || fileName === '' || !GEOTIFF_FILE_NAME_REGEX.test(fileName)) {
        return _response.status(400).json({
            status_code: 400,
            message: "Invalid GeoTIFF file name.",
            error: {
                details: "The GeoTIFF file name must match the pattern 'whout<flood_layer><timestamp>.tif'."    
            }
        });
    }   

    next();
}

// Validate whether the GeoTIFF file exists and is readable
export async function validateGeoTIFFFileExistsAndIsReadable(request: Request, _response: Response, next: NextFunction) {
    
    const file = fileURLToPath(import.meta.url);
    const directoryName = path.dirname(file);
    const directoryPath = path.join(directoryName, 'geotiff');

    const fileName = request.body.file;
    const filePath = `${directoryPath}/${fileName}`;

    console.log(`Checking if the GeoTIFF file exists in the directory: ${directoryPath}`);
    console.log(`Checking if the GeoTIFF file exists: ${filePath}`);

    try {
        await fs.promises.access(filePath, fs.constants.F_OK | fs.constants.R_OK);

    } catch (err) {
        console.error(`GeoTIFF file not found or not readable: ${filePath}`);
        return _response.status(400).json({
            status_code: 400,
            message: "GeoTIFF file not found or not readable.",
            error: {
                details: "The GeoTIFF file does not exist in the directory or is not readable."
            }
        });
    }

    next();
}

// Validate the GeoTIFF URL provided in the request body
export function validateGeoTIFFUrl(request: Request, _response: Response, next: NextFunction) {

    const geotiffURL = request.body.geotiffURL;
    
    // Check if the provided URL is not undefined or empty
    if(geotiffURL === undefined || geotiffURL === '' || typeof geotiffURL !== 'string') {
        return _response.status(400).json({
            status_code: 400,
            message: "The geoTIFF URL is not valid",
            error: {
                details: "The geoTIFF URL is undefined or empty"
            }
        })
    }

    next();
}

// Validate the flood layer name provided in the request body
export function validateFloodLayer(request: Request, _response: Response, next: NextFunction){

    const floodLayer = request.body.layer;

    // Check if the provided layer is not undefined or empty
    if(floodLayer === undefined || floodLayer === '' || typeof floodLayer !== 'string') {
        return _response.status(400).json({
            status_code: 400,
            message: "The flood layer name is not valid",
            error:{
                details: "The flood layer name is undefined or empty"
            }
        });
    }

    if(!FLOOD_LAYER_NAME_REGEX.test(floodLayer)) {
        return _response.status(400).json({
            status_code: 400,
            message: "The flood layer name is not valid",
            error:{
                details: "The flood layer name must match the pattern 'floodExtent<LayerName><timestamp>'"
            }
        });
    }

    next();
}