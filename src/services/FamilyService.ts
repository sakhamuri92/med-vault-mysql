import { FamilyRepository } from '../repositories/FamilyRepository';
import { Family } from '../models/Family';

export class FamilyService {
  private familyRepository: FamilyRepository;

  constructor() {
    this.familyRepository = new FamilyRepository();
  }

  async createFamily(familyName: string, userId: string): Promise<Family> {
    if (!familyName || familyName.trim().length === 0) {
      throw new Error('Family name cannot be empty');
    }
    return this.familyRepository.create(familyName, userId);
  }

  async getFamilyById(familyId: string): Promise<Family | null> {
    return this.familyRepository.findById(familyId);
  }

  async getUserFamilies(userId: string): Promise<Family[]> {
    return this.familyRepository.findByCreator(userId);
  }

  async updateFamily(familyId: string, updates: Partial<Family>): Promise<Family[]> {
    const family = await this.familyRepository.findById(familyId);
    if (!family) {
      throw new Error('Family not found');
    }
    const [, families] = await this.familyRepository.update(familyId, updates);
    return families;
  }

  async deleteFamily(familyId: string): Promise<void> {
    const family = await this.familyRepository.findById(familyId);
    if (!family) {
      throw new Error('Family not found');
    }
    await this.familyRepository.softDelete(familyId);
  }
}
