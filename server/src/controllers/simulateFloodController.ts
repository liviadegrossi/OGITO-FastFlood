import { type Request, type Response} from 'express';
import { simulateFloodExtent } from '../services/fastfloodService';

export async function simulateFloodHandler(request: Request, response: Response) {

    const bbox: number[] = Array.from(Object.values(request.body.bbox));
    const resultFloodSimulation = await simulateFloodExtent(bbox); 
    
    return response.status(resultFloodSimulation.status_code).json(resultFloodSimulation);
}
