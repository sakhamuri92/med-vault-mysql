import { Router, Request, Response, NextFunction } from 'express';
import { FamilyController } from '../controllers/FamilyController';
import { auth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { CreateFamilySchema, UpdateFamilySchema } from '../utils/validation';

const router = Router();
const familyController = new FamilyController();

// Create family
router.post(
  '/',
  auth,
  validate(CreateFamilySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.userId!;
      req.body.userId = userId;
      await familyController.createFamily(req, res);
    } catch (error) {
      next(error);
    }
  },
);

// Get user's families (list)
router.get('/', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId!;
    req.body = req.body || {};
    req.body.userId = userId;
    await familyController.getUserFamilies(req, res);
  } catch (error) {
    next(error);
  }
});

// Get family by ID
router.get('/:familyId', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await familyController.getFamilyById(req, res);
  } catch (error) {
    next(error);
  }
});

// Update family
router.put(
  '/:familyId',
  auth,
  validate(UpdateFamilySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await familyController.updateFamily(req, res);
    } catch (error) {
      next(error);
    }
  },
);

// Delete family
router.delete('/:familyId', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await familyController.deleteFamily(req, res);
  } catch (error) {
    next(error);
  }
});

export default router;
