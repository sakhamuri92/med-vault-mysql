import { Router, Request, Response, NextFunction } from 'express';
import { MemberController } from '../controllers/MemberController';
import { auth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { CreateMemberSchema, UpdateMemberSchema } from '../utils/validation';

const router = Router({ mergeParams: true });
const memberController = new MemberController();

// Add member to family
router.post(
  '/',
  auth,
  validate(CreateMemberSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await memberController.addMember(req, res);
    } catch (error) {
      next(error);
    }
  },
);

// Get family members list
router.get('/', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await memberController.getFamilyMembers(req, res);
  } catch (error) {
    next(error);
  }
});

// Get specific member
router.get('/:memberId', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await memberController.getMemberById(req, res);
  } catch (error) {
    next(error);
  }
});

// Update member
router.put(
  '/:memberId',
  auth,
  validate(UpdateMemberSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await memberController.updateMember(req, res);
    } catch (error) {
      next(error);
    }
  },
);

// Delete member
router.delete('/:memberId', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await memberController.deleteMember(req, res);
  } catch (error) {
    next(error);
  }
});

// Link user to member
router.post(
  '/:memberId/link-user',
  auth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await memberController.linkUserToMember(req, res);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
