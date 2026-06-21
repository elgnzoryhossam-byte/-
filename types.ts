
export type Role = 'USER' | 'ADMIN' | 'OWNER';

export interface User {
  id: string;
  email: string;
  name: string;
  password?: string; // كلمة المرور
  role: Role;
  department?: string; // Only for Admin
  isApproved: boolean;
}

export interface Proposal {
  id: string;
  proposalName: string;
  proposerName: string;
  sapNumber: string;
  phoneNumber: string;
  department: string;
  requirements: string;
  explanation: string;
  benefit: string;
  location: string;
  month: string;
  jobTitle: string;
  managerFeedback: string; // إفادة المدير (قيد الانتظار، مقبول، مرفوض)
  ticketNumber: string;
  submittedAt: string;
  attachment?: string; // Base64 encoded string
  attachmentName?: string;
  attachmentType?: string;
}

export const DEPARTMENTS = [
  "قسم البيع المباشر",
  "قسم الغير مباشر",
  "قسم المراجعه + المرتجعات",
  "قسم مراقبة المخزون",
  "قسم المطابقه",
  "ابيس",
  "بورسعيد"
];

export const MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
];
