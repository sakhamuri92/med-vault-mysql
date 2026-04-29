import { Request, Response } from 'express';
import { FamilyMembershipService } from '../services/FamilyMembershipService';
import { MembershipRole } from '../models/FamilyMembership';

export class FamilyMembershipController {
  private membershipService: FamilyMembershipService;

  constructor() {
    this.membershipService = new FamilyMembershipService();
  }

  async addUserToFamily(req: Request, res: Response): Promise<void> {
    try {
      const familyId = String(req.params.familyId);
      const { userId, role } = req.body;

      if (!userId) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const memberRole = role || MembershipRole.VIEWER;

      if (!Object.values(MembershipRole).includes(memberRole)) {
        res.status(400).json({ error: 'Invalid membership role' });
        return;
      }

      const membership = await this.membershipService.addUserToFamily(userId, familyId, memberRole);
      res.status(201).json(membership);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }

  async getUserFamilyMemberships(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.body.userId; // Assumes middleware attaches this

      const memberships = await this.membershipService.getUserFamilyMemberships(userId);
      res.json(memberships);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getFamilyMembers(req: Request, res: Response): Promise<void> {
    try {
      const familyId = String(req.params.familyId);
      const memberships = await this.membershipService.getFamilyMembers(familyId);

      res.json(memberships);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateMembershipRole(req: Request, res: Response): Promise<void> {
    try {
      const membershipId = String(req.params.membershipId);
      const { role } = req.body;

      if (!role || !Object.values(MembershipRole).includes(role)) {
        res.status(400).json({ error: 'Valid membership role is required' });
        return;
      }

      const memberships = await this.membershipService.updateMembershipRole(membershipId, role);

      if (memberships.length === 0) {
        res.status(404).json({ error: 'Membership not found' });
        return;
      }

      res.json(memberships[0]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }

  async removeUserFromFamily(req: Request, res: Response): Promise<void> {
    try {
      const membershipId = String(req.params.membershipId);

      await this.membershipService.removeUserFromFamily(membershipId);
      res.status(204).send();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }
}
