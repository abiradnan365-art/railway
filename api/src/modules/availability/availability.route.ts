import express, { type Request, type Response } from 'express';



export const availabilityRouter = express.Router({ caseSensitive: true, strict: true });

availabilityRouter.get('/', (req: Request, res: Response) => {
  res.send('server is availavle');
});

availabilityRouter.get('/events', (req: Request, res: Response) => {
  res.send({message: 'tom tomorrow'});
});

// mount the router on an app
