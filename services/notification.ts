
import { Proposal, User } from '../types';
import { storage } from './storage';

export const notificationService = {
  /**
   * Simulates sending an email notification.
   * In a production environment, this would call an API like EmailJS, SendGrid, or a custom backend.
   */
  sendProposalNotification: async (proposal: Proposal) => {
    const allUsers = storage.getUsers();
    
    // 1. Find the Owner
    const owner = allUsers.find(u => u.role === 'OWNER');
    
    // 2. Find the Admin for this specific department
    const departmentAdmin = allUsers.find(u => 
      u.role === 'ADMIN' && 
      u.department === proposal.department && 
      u.isApproved
    );

    const recipients = [];
    if (owner) recipients.push({ email: owner.email, name: owner.name, role: 'المالك' });
    if (departmentAdmin) recipients.push({ email: departmentAdmin.email, name: departmentAdmin.name, role: 'مدير القسم' });

    console.log("%c📧 إشعار بريدي جديد", "color: #1d4ed8; font-weight: bold; font-size: 1.2rem;");
    console.log(`المقترح: ${proposal.proposalName}`);
    console.log(`مقدم الطلب: ${proposal.proposerName}`);
    
    recipients.forEach(r => {
      console.log(`%cإلى: ${r.name} (${r.email}) [${r.role}]`, "color: #059669;");
      // Here you would integrate with a service like EmailJS:
      // emailjs.send('service_id', 'template_id', { to_email: r.email, ... })
    });

    return recipients;
  }
};
