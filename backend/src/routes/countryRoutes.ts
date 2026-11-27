import { Router } from 'express';
import { handleGetCountryDossier, handleListCountries } from '../controllers/countryController';
import { validateFilterQuery } from '../middleware/validateRequest';

const router = Router();

router.get('/', validateFilterQuery, handleListCountries);
router.get('/:id', validateFilterQuery, handleGetCountryDossier);

export default router;
