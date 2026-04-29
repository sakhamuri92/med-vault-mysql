import { Request, Response } from 'express';
import { FamilyService } from '../services/FamilyService';

export class FamilyController {
  private familyService: FamilyService;

  constructor() {
    this.familyService = new FamilyService();
  }

  async createFamily(req: Request, res: Response): Promise<void> {
    try {
      const { familyName } = req.body;
      const userId = req.body.userId; // Assumes middleware attaches this

      if (!familyName) {
        res.status(400).json({ error: 'Family name is required' });
        return;
      }

      const family = await this.familyService.createFamily(familyName, userId);
      res.status(201).json(family);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }

  async getFamilyById(req: Request, res: Response): Promise<void> {
    try {
      const familyId = String(req.params.familyId);
      const family = await this.familyService.getFamilyById(familyId);

      if (!family) {
        res.status(404).json({ error: 'Family not found' });
        return;
      }

      res.json(family);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getUserFamilies(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.body.userId; // Assumes middleware attaches this

      const families = await this.familyService.getUserFamilies(userId);
      res.json(families);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateFamily(req: Request, res: Response): Promise<void> {
    try {
      const familyId = String(req.params.familyId);
      const updates = req.body;

      const families = await this.familyService.updateFamily(familyId, updates);

      if (families.length === 0) {
        res.status(404).json({ error: 'Family not found' });
        return;
      }

      res.json(families[0]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }

  async deleteFamily(req: Request, res: Response): Promise<void> {
    try {
      const familyId = String(req.params.familyId);

      await this.familyService.deleteFamily(familyId);
      res.status(204).send();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }
}
