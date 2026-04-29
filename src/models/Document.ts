import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';
import { Member } from './Member';

export enum DocumentType {
  LAB_REPORT = 'lab_report',
  PRESCRIPTION = 'prescription',
  DOCTOR_VISIT = 'doctor_visit',
  VACCINATION = 'vaccination',
  BILL = 'bill',
  HOSPITALIZATION = 'hospitalization',
  OTHER = 'other',
}

export class Document extends Model<InferAttributes<Document>, InferCreationAttributes<Document>> {
  declare documentId: CreationOptional<string>;
  declare memberId: string;
  declare documentType: DocumentType;
  declare title: string;
  declare documentDate: CreationOptional<Date | null>;
  declare fileUrl: string;
  declare notes: CreationOptional<string | null>;
  declare isActive: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Document.init(
  {
    documentId: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: () => uuidv4(),
    },
    memberId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: Member,
        key: 'memberId',
      },
    },
    documentType: {
      type: DataTypes.ENUM(...Object.values(DocumentType)),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    documentDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    fileUrl: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'document',
    timestamps: true,
    indexes: [{ fields: ['memberId'] }, { fields: ['documentType'] }, { fields: ['createdAt'] }],
  },
);

Document.belongsTo(Member, { foreignKey: 'memberId', as: 'member' });
