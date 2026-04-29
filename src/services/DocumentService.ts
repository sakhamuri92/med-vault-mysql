import { DocumentRepository } from '../repositories/DocumentRepository';
import { MemberRepository } from '../repositories/MemberRepository';
import { Document, DocumentType } from '../models/Document';

export class DocumentService {
  private documentRepository: DocumentRepository;
  private memberRepository: MemberRepository;

  constructor() {
    this.documentRepository = new DocumentRepository();
    this.memberRepository = new MemberRepository();
  }

  async uploadDocument(
    memberId: string,
    documentType: DocumentType,
    title: string,
    fileUrl: string,
    documentDate?: Date,
    notes?: string,
  ): Promise<Document> {
    const member = await this.memberRepository.findById(memberId);
    if (!member) {
      throw new Error('Member not found');
    }

    if (!title || title.trim().length === 0) {
      throw new Error('Document title cannot be empty');
    }

    if (!fileUrl || fileUrl.trim().length === 0) {
      throw new Error('File URL cannot be empty');
    }

    return this.documentRepository.create(
      memberId,
      documentType,
      title,
      fileUrl,
      documentDate,
      notes,
    );
  }

  async getDocumentById(documentId: string): Promise<Document | null> {
    return this.documentRepository.findById(documentId);
  }

  async getMemberDocuments(memberId: string): Promise<Document[]> {
    return this.documentRepository.findByMemberId(memberId);
  }

  async updateDocument(documentId: string, updates: Partial<Document>): Promise<Document[]> {
    const document = await this.documentRepository.findById(documentId);
    if (!document) {
      throw new Error('Document not found');
    }
    const [, documents] = await this.documentRepository.update(documentId, updates);
    return documents;
  }

  async deleteDocument(documentId: string): Promise<void> {
    const document = await this.documentRepository.findById(documentId);
    if (!document) {
      throw new Error('Document not found');
    }
    await this.documentRepository.softDelete(documentId);
  }
}
