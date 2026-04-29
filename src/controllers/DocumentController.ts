import { Request, Response } from 'express';
import { DocumentService } from '../services/DocumentService';
import { DocumentType } from '../models/Document';

export class DocumentController {
  private documentService: DocumentService;

  constructor() {
    this.documentService = new DocumentService();
  }

  async uploadDocument(req: Request, res: Response): Promise<void> {
    try {
      const memberId = String(req.params.memberId);
      const { documentType, title, fileUrl, documentDate, notes } = req.body;

      if (!documentType || !Object.values(DocumentType).includes(documentType)) {
        res.status(400).json({ error: 'Valid document type is required' });
        return;
      }

      if (!title) {
        res.status(400).json({ error: 'Document title is required' });
        return;
      }

      if (!fileUrl) {
        res.status(400).json({ error: 'File URL is required' });
        return;
      }

      const document = await this.documentService.uploadDocument(
        memberId,
        documentType,
        title,
        fileUrl,
        documentDate ? new Date(documentDate) : undefined,
        notes,
      );

      res.status(201).json(document);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }

  async getDocumentById(req: Request, res: Response): Promise<void> {
    try {
      const documentId = String(req.params.documentId);
      const document = await this.documentService.getDocumentById(documentId);

      if (!document) {
        res.status(404).json({ error: 'Document not found' });
        return;
      }

      res.json(document);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getMemberDocuments(req: Request, res: Response): Promise<void> {
    try {
      const memberId = String(req.params.memberId);
      const documents = await this.documentService.getMemberDocuments(memberId);

      res.json(documents);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateDocument(req: Request, res: Response): Promise<void> {
    try {
      const documentId = String(req.params.documentId);
      const updates = req.body;

      const documents = await this.documentService.updateDocument(documentId, updates);

      if (documents.length === 0) {
        res.status(404).json({ error: 'Document not found' });
        return;
      }

      res.json(documents[0]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }

  async deleteDocument(req: Request, res: Response): Promise<void> {
    try {
      const documentId = String(req.params.documentId);

      await this.documentService.deleteDocument(documentId);
      res.status(204).send();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }
}
