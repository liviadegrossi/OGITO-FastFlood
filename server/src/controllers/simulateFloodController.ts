import { type Request, type Response} from 'express';
import { simulateFloodExtent } from '../services/fastfloodService.ts';

export async function simulateFloodHandler(request: Request, response: Response) {

    const requestBody = (request.body);
    const resultFloodSimulation = await simulateFloodExtent(requestBody); 
    
    return response.status(resultFloodSimulation.status_code).json(resultFloodSimulation);
}
