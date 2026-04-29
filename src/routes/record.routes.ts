import { Router, Request, Response, NextFunction } from 'express';
import { DocumentController } from '../controllers/DocumentController';
import { auth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { CreateDocumentSchema, UpdateDocumentSchema } from '../utils/validation';

const router = Router({ mergeParams: true });
const documentController = new DocumentController();

// Upload document (create)
router.post(
  '/',
  auth,
  validate(CreateDocumentSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await documentController.uploadDocument(req, res);
    } catch (error) {
      next(error);
    }
  },
);

// Get member's documents
router.get('/member/:memberId', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await documentController.getMemberDocuments(req, res);
  } catch (error) {
    next(error);
  }
});

// Get specific document
router.get('/:documentId', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await documentController.getDocumentById(req, res);
  } catch (error) {
    next(error);
  }
});

// Update document
router.put(
  '/:documentId',
  auth,
  validate(UpdateDocumentSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await documentController.updateDocument(req, res);
    } catch (error) {
      next(error);
    }
  },
);

// Delete document
router.delete('/:documentId', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await documentController.deleteDocument(req, res);
  } catch (error) {
    next(error);
  }
});

export default router;
