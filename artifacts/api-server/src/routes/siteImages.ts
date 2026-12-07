/**
 * Public pictures uploaded through the Site Assistant (logo, homepage photo, tile images).
 *
 *   GET /site-images/:name   → the image, cacheable for a year (names are unique)
 *
 * Uploading is a teacher action on the assistant route (POST /teacher/assistant/uploads).
 * This path is open even when the hub has an access code, because the logo
 * must show on the code page itself.
 */
import { Router, type IRouter, type Request, type Response } from 'express';
import { streamSiteImage } from '../lib/siteImages';

const router: IRouter = Router();

router.get('/site-images/:name', async (req: Request, res: Response) => {
  await streamSiteImage(String(req.params.name), res);
});

export default router;
