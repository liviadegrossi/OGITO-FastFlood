import fs from 'fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

const envFilePath = fileURLToPath(new URL('../../.env', import.meta.url));
loadEnvFile(envFilePath);

export async function simulateFloodExtent(bbox: number[]) {

    const fastFloodApiUrl = String(process.env.FASTFLOOD_API_URL);
    const fastFloodApiKey = process.env.FASTFLOOD_API_KEY;

    // Set the request body to be sent to the FastFlood API
    const requestBody = { 
        "autohazard": { 
            "bbox": bbox, 
            "resolution": "medium",
            "return_period": "50",
            "scenario": "flashfloodfluvialflood"
        }
    };

    // simulate the flood extent using the FastFlood API
    const response = await fetch(fastFloodApiUrl, {
        method: 'POST',
        headers: {
            'Cache-Control': 'max-age=86400',
            'Content-Type': 'application/json',
            'api-key': `${fastFloodApiKey}`,
        },
        body: JSON.stringify(requestBody),
    });

    // read the body of the response
    const responseBody = await response.json();

    // Send the response back to the endpoint
    if(responseBody.status_code === 200) {
        const floodExtentData = responseBody.data.files[0];
        const floodExtentUrl = floodExtentData.href;
        
        return {
            status_code: 200,
            message: 'Flood simulation completed successfully',
            data: {
                floodExtentUrl: floodExtentUrl
            }
        }

    } else { 

        return {
            status_code: responseBody.status_code,
            message: responseBody.message,
            error: {
                details: responseBody.errors.msg
            }
        }
    }

}

// Retrieve the GeoTIFF file from a provided URL and save it to the geotiff directory
export async function retrieveGeotiffFile(geotiffUrl: string, floodLayer: string){

    const fastFloodApiKey = process.env.FASTFLOOD_API_KEY;
    const fileName= 'whout' + floodLayer + '.tif';

    const directoryPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'geotiff');
    const outputPath = path.join(directoryPath, fileName);

    const response = await fetch(geotiffUrl, {
        headers: {
            'Cache-Control': 'max-age=86400',
            'Content-Type': 'application/json',
            'api-key': `${fastFloodApiKey}`,
        }
    });
    console.log('Retrieve GeoTIFF file response:', response.json());

    if (response.status !== 200 || !response.body) { 
        return {
            status_code: response.status,
            message: 'Error while retrieving the geoTIFF file',
            error: {
                details: response.statusText
            }
        }
    }

    await pipeline(
        Readable.fromWeb(response.body),
        fs.createWriteStream(outputPath)
    );

    return {
        status_code: response.status,
        message: 'GeoTIFF file retrieved successfully',
        data: {
            details: response.statusText,
            fileName: fileName
        }
    }
    
}