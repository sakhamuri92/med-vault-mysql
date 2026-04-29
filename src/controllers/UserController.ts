import { Request, Response } from 'express';
import { UserService } from '../services/UserService';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const userId = String(req.params.userId);
      const user = await this.userService.getUserById(userId);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json(user);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getUserByPhone(req: Request, res: Response): Promise<void> {
    try {
      const { phone } = req.query;

      if (!phone || typeof phone !== 'string') {
        res.status(400).json({ error: 'Phone number is required' });
        return;
      }

      const user = await this.userService.getUserByPhone(phone);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json(user);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async verifyPhone(req: Request, res: Response): Promise<void> {
    try {
      const userId = String(req.params.userId);
      const users = await this.userService.verifyPhoneForUser(userId);

      if (users.length === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json(users[0]);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = String(req.params.userId);
      const updates = req.body;

      const users = await this.userService.updateUser(userId, updates);

      if (users.length === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json(users[0]);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
