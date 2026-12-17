import {type Request, type Response} from 'express';
import { convertFloodCategories } from '../services/geotiffProcessingService.ts';
import { retrieveGeotiffFile } from '../services/fastfloodService.ts';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Controller function to handle the conversion of flood categories for an existing GeoTIFF file
export async function convertFloodCategoriesHandler(request: Request, response: Response) {

    const serviceDirectory = path.dirname(fileURLToPath(import.meta.url));
    const serverDirectory = path.resolve(serviceDirectory, '../..');
    const geotiffDirectory = path.join(serverDirectory, 'geotiff');
    const floodCategories = Object.values(request.body.categories);
    const fileName = request.body.fileName;

    const convertFile = await convertFloodCategories(fileName, floodCategories as number[], geotiffDirectory);

    if(convertFile.stdout !== '') {

        const startIndex = convertFile.stdout.indexOf('flood');
        const file = convertFile.stdout.slice(startIndex).trim();
        const baseUrl = process.env.BASE_URL;
        const fileUrl = new URL(
            `/floodExtent/${encodeURIComponent(file)}`,
            baseUrl
        ).toString();

        return response.status(200).json({
            status_code: 200,
            message: 'Flood categories converted successfully',
            data: {
                url: fileUrl 
            }
        });
    } else if (convertFile.stderr !== '') {
        return response.status(500).json({
            status_code: 500,
            message: 'The flood categories could not be converted',
            error: {
                details: convertFile.stderr
            }
        });
    }

}

// Controller function to handle the retrieval and conversion of a GeoTIFF file from a provided URL
export async function retrieveAndConvertGeotiffHandler(request: Request, response: Response) {

    const serviceDirectory = path.dirname(fileURLToPath(import.meta.url));
    const serverDirectory = path.resolve(serviceDirectory, '../..');
    const geotiffDirectory = path.join(serverDirectory, 'geotiff');
    const floodCategories = [0.0, 0.05, 0.5, 1.0, 10.0];
    const geotiffUrl = request.body.geotiffURL;
    const floodLayer = request.body.layerName;

    // Retrieve the GeoTIFF file from the provided URL 
    const retrieveFile = await retrieveGeotiffFile(geotiffUrl, floodLayer, geotiffDirectory);

    if(retrieveFile.status_code !== 200) {
        return response.status(retrieveFile.status_code).json({
            status_code: retrieveFile.status_code,
            message: 'Error while retrieving the geoTIFF file',
            error: {
                details: retrieveFile.error?.details
            }
        });
    }

    // Convert the water depth of the retrieved GeoTIFF file to RGB values based on the provided flood categories
    const convertFile = await convertFloodCategories(floodLayer, floodCategories, geotiffDirectory);

    if(convertFile.stdout !== '') {
        const startIndex = convertFile.stdout.indexOf('flood');
        const file = convertFile.stdout.slice(startIndex).trim();
        const baseUrl = process.env.BASE_URL;
        const fileUrl = new URL(
            `/floodExtent/${encodeURIComponent(file)}`,
            baseUrl
        ).toString();

        return response.status(200).json({
            status_code: 200,
            message: 'GeoTIFF file converted successfully',
            data: {
                url: fileUrl
            }
        });

    } else {
        return response.status(500).json({
            status_code: 500,
            message: 'There was an internal error when converting the water depth',
            error: {
                details: convertFile.stderr
            }
        });
    }

}