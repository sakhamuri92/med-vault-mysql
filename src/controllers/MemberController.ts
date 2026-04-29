import { Request, Response } from 'express';
import { MemberService } from '../services/MemberService';

export class MemberController {
  private memberService: MemberService;

  constructor() {
    this.memberService = new MemberService();
  }

  async addMember(req: Request, res: Response): Promise<void> {
    try {
      const familyId = String(req.params.familyId);
      const { firstName, lastName, displayName } = req.body;

      const member = await this.memberService.addMemberToFamily(
        familyId,
        firstName,
        lastName,
        displayName,
      );

      res.status(201).json(member);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }

  async getMemberById(req: Request, res: Response): Promise<void> {
    try {
      const memberId = String(req.params.memberId);
      const member = await this.memberService.getMemberById(memberId);

      if (!member) {
        res.status(404).json({ error: 'Member not found' });
        return;
      }

      res.json(member);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getFamilyMembers(req: Request, res: Response): Promise<void> {
    try {
      const familyId = String(req.params.familyId);
      const members = await this.memberService.getFamilyMembers(familyId);

      res.json(members);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateMember(req: Request, res: Response): Promise<void> {
    try {
      const memberId = String(req.params.memberId);
      const updates = req.body;

      const members = await this.memberService.updateMember(memberId, updates);

      if (members.length === 0) {
        res.status(404).json({ error: 'Member not found' });
        return;
      }

      res.json(members[0]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }

  async linkUserToMember(req: Request, res: Response): Promise<void> {
    try {
      const memberId = String(req.params.memberId);
      const { userId } = req.body;

      if (!userId) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      await this.memberService.linkUserToMember(memberId, userId);
      const member = await this.memberService.getMemberById(memberId);

      res.json(member);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }

  async deleteMember(req: Request, res: Response): Promise<void> {
    try {
      const memberId = String(req.params.memberId);

      await this.memberService.removeMember(memberId);
      res.status(204).send();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(400).json({ error: errorMessage });
    }
  }
}
