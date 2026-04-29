import { Document, DocumentType } from '../models/Document';
import { Member } from '../models/Member';

export class DocumentRepository {
  async create(
    memberId: string,
    documentType: DocumentType,
    title: string,
    fileUrl: string,
    documentDate?: Date,
    notes?: string,
  ): Promise<Document> {
    return Document.create({
      memberId,
      documentType,
      title,
      fileUrl,
      documentDate,
      notes,
    });
  }

  async findById(documentId: string): Promise<Document | null> {
    return Document.findByPk(documentId, {
      include: [{ model: Member, as: 'member' }],
    });
  }

  async findByMemberId(memberId: string): Promise<Document[]> {
    return Document.findAll({
      where: { memberId, isActive: true },
      include: [{ model: Member, as: 'member' }],
      order: [['createdAt', 'DESC']],
    });
  }

  async update(documentId: string, updates: Partial<Document>): Promise<[number, Document[]]> {
    return Document.update(updates, {
      where: { documentId },
      returning: true,
    });
  }

  async softDelete(documentId: string): Promise<void> {
    await Document.update({ isActive: false }, { where: { documentId } });
  }
}
