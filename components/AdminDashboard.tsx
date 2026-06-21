
import React, { useState, useMemo, useEffect } from 'react';
import { Proposal, User, MONTHS, Role, DEPARTMENTS } from '../types';
import { storage } from '../services/storage';
// Added ClipboardList to the lucide-react imports
import { FileSpreadsheet, Search, Calendar, Users, Download, Shield, UserCog, Building2, Edit3, CheckCircle, XCircle, MapPin, Ticket, ClipboardList } from 'lucide-react';
import * as XLSX from 'xlsx';

interface AdminDashboardProps {
  user: User;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'proposals' | 'users'>('proposals');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [users, setUsers] = useState<User[]>([]);
  const [localProposals, setLocalProposals] = useState<Proposal[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const fetchedUsers = await storage.getUsers();
        const fetchedProposals = await storage.getProposals();
        setUsers(fetchedUsers);
        setLocalProposals(fetchedProposals);
      } catch (err) {
        console.error('Error fetching data from Firestore:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const isOwner = user.role === 'OWNER';
  const isAdmin = user.role === 'ADMIN';

  const filteredProposals = useMemo(() => {
    let list = [...localProposals];
    
    // 1. Role-based filtering: Admin sees only their department, Owner sees all
    if (isAdmin && user.department) {
      list = list.filter(p => p.department === user.department);
    } else if (!isOwner) {
      // Security fallback: non-admins/owners see nothing in dashboard
      list = [];
    }

    // 2. Month filtering
    if (selectedMonth) {
      list = list.filter(p => p.month === selectedMonth);
    }

    // 3. Search filtering
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      list = list.filter(p => 
        p.proposalName.toLowerCase().includes(lowerSearch) || 
        p.proposerName.toLowerCase().includes(lowerSearch) ||
        p.sapNumber.includes(searchTerm) ||
        p.ticketNumber.toLowerCase().includes(lowerSearch)
      );
    }

    return list.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }, [localProposals, user, selectedMonth, searchTerm]);

  const handleUpdateStatus = async (proposalId: string, newStatus: string) => {
    await storage.updateProposalStatus(proposalId, newStatus);
    const updated = await storage.getProposals();
    setLocalProposals(updated);
  };

  const handleApproveUser = async (userId: string) => {
    const updated = await storage.updateUser(userId, { isApproved: true });
    if (updated) {
      const fetchedUsers = await storage.getUsers();
      setUsers(fetchedUsers);
    }
  };

  const handleRejectUser = async (userId: string) => {
    await storage.deleteUser(userId);
    const fetchedUsers = await storage.getUsers();
    setUsers(fetchedUsers);
  };

  const handleRoleChange = async (userId: string, newRole: Role) => {
    const updates: Partial<User> = { role: newRole };
    if (newRole !== 'ADMIN') updates.department = undefined;
    const updated = await storage.updateUser(userId, updates);
    if (updated) {
      const fetchedUsers = await storage.getUsers();
      setUsers(fetchedUsers);
    }
  };

  const handleDeptChange = async (userId: string, newDept: string) => {
    const updated = await storage.updateUser(userId, { department: newDept });
    if (updated) {
      const fetchedUsers = await storage.getUsers();
      setUsers(fetchedUsers);
    }
  };

  const exportToExcel = () => {
    const dataToExport = filteredProposals.map(p => ({
      'اسم المقترح': p.proposalName,
      'اسم مقدم الطلب': p.proposerName,
      'رقم الساب': p.sapNumber,
      'رقم التليفون': p.phoneNumber,
      'القسم': p.department,
      'مكان التنفيذ': p.location,
      'الشهر': p.month,
      'الوظيفة': p.jobTitle,
      'شرح المقترح': p.explanation,
      'متطلبات التنفيذ': p.requirements,
      'العائد المادي/المعنوي': p.benefit,
      'رقم التكت': p.ticketNumber,
      'إفادة المدير': p.managerFeedback,
      'تاريخ التقديم': p.submittedAt
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المقترحات");
    
    const fileName = `مقترحات_${user.department || 'الكل'}_${new Date().toLocaleDateString('ar-EG')}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const handleDownloadAttachment = (proposal: Proposal) => {
    if (!proposal.attachment) return;
    const link = document.createElement('a');
    link.href = proposal.attachment;
    link.download = proposal.attachmentName || 'ملف_مقترح';
    link.click();
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-700 mb-4"></div>
        <p className="text-blue-900 font-bold text-lg">جاري تحميل البيانات والمقترحات من قاعدة البيانات...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      <div className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-blue-900 mb-2">لوحة التحكم والمراجعة</h1>
          <p className="text-gray-500 font-bold text-lg">
            {isAdmin ? `إدارة مقترحات ${user.department}` : 'عرض كافة مقترحات مخازن الإنتاج التام'}
          </p>
        </div>
        
        <div className="flex flex-wrap gap-4">
          {isOwner && (
            <div className="flex bg-white/60 backdrop-blur-md p-1.5 rounded-[1.25rem] border border-gray-200 shadow-lg">
              <button 
                onClick={() => setActiveTab('proposals')}
                className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${activeTab === 'proposals' ? 'bg-blue-700 text-white shadow-md' : 'text-gray-600 hover:bg-white'}`}
              >
                المقترحات
              </button>
              <button 
                onClick={() => setActiveTab('users')}
                className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${activeTab === 'users' ? 'bg-blue-700 text-white shadow-md' : 'text-gray-600 hover:bg-white'}`}
              >
                المستخدمين
              </button>
            </div>
          )}
          <button
            onClick={exportToExcel}
            className="flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-2xl shadow-xl transition-all transform hover:-translate-y-1 font-black"
          >
            <FileSpreadsheet size={22} />
            تصدير ملف Excel
          </button>
        </div>
      </div>

      {activeTab === 'proposals' ? (
        <div className="bg-white/95 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-gray-200 overflow-hidden">
          <div className="p-8 border-b border-gray-100 bg-gray-50/30 flex flex-wrap gap-6 items-center">
            <div className="relative flex-1 min-w-[320px]">
              <Search className="absolute right-4 top-3.5 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="بحث (الاسم، المقترح، الساب، التكت)..."
                className="w-full pr-14 pl-4 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none text-right shadow-sm bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-2xl border border-gray-200 shadow-sm">
              <Calendar size={20} className="text-blue-600" />
              <select
                className="outline-none bg-transparent text-sm font-black text-gray-700 min-w-[140px]"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                <option value="">كافة الشهور</option>
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-blue-900 text-white text-sm font-black">
                  <th className="px-6 py-5">المقترح</th>
                  <th className="px-6 py-5">صاحب الطلب</th>
                  <th className="px-6 py-5">القسم</th>
                  <th className="px-6 py-5">مكان التنفيذ</th>
                  <th className="px-6 py-5">المرفق</th>
                  <th className="px-6 py-5">رقم التكت</th>
                  <th className="px-6 py-5 min-w-[180px]">إفادة المدير</th>
                  <th className="px-6 py-5">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm font-bold">
                {filteredProposals.length > 0 ? filteredProposals.map((p) => (
                  <tr key={p.id} className="hover:bg-blue-50/40 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="font-black text-blue-900">{p.proposalName}</div>
                      <div className="text-[10px] text-gray-400 mt-1 line-clamp-1">{p.explanation}</div>
                    </td>
                    <td className="px-6 py-5 text-gray-700">
                      <div>{p.proposerName}</div>
                      <div className="text-[10px] text-gray-400">SAP: {p.sapNumber}</div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 bg-blue-50 text-blue-800 rounded-lg text-xs font-black">{p.department}</span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-1.5 text-gray-500">
                        <MapPin size={14} className="text-blue-500" />
                        {p.location}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      {p.attachment ? (
                        <button 
                          onClick={() => handleDownloadAttachment(p)}
                          className="flex items-center gap-2 text-blue-700 hover:text-blue-900 font-black p-2 hover:bg-blue-100 rounded-xl transition-all"
                        >
                          <Download size={18} />
                          تحميل
                        </button>
                      ) : <span className="text-gray-300 italic">لا يوجد</span>}
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-1.5 font-mono text-gray-600">
                        <Ticket size={14} />
                        {p.ticketNumber}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <select 
                          value={p.managerFeedback}
                          onChange={(e) => handleUpdateStatus(p.id, e.target.value)}
                          className={`px-4 py-2 rounded-xl text-xs font-black border-none outline-none ring-2 ring-gray-100 focus:ring-blue-600 bg-white transition-all cursor-pointer ${
                            p.managerFeedback === 'مقبول' ? 'text-green-700 bg-green-50 shadow-inner' :
                            p.managerFeedback === 'مرفوض' ? 'text-red-700 bg-red-50 shadow-inner' :
                            'text-yellow-700 bg-yellow-50 shadow-inner'
                          }`}
                        >
                          <option value="قيد الانتظار">قيد الانتظار</option>
                          <option value="مقبول">موافقة ✅</option>
                          <option value="مرفوض">رفض ❌</option>
                        </select>
                        <Edit3 size={14} className="text-gray-300 group-hover:text-blue-400 transition-colors" />
                      </div>
                    </td>
                    <td className="px-6 py-5 text-gray-400 whitespace-nowrap text-xs">{p.submittedAt}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={8} className="px-6 py-24 text-center">
                      <div className="flex flex-col items-center gap-4 text-gray-300">
                        <ClipboardList size={64} className="opacity-20" />
                        <span className="text-xl font-black">لا توجد مقترحات مسجلة حالياً</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white/95 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-gray-200 overflow-hidden">
          <div className="p-8 border-b border-gray-100 bg-blue-50/30 flex justify-between items-center">
            <h2 className="text-2xl font-black text-blue-900 flex items-center gap-4">
              <Users size={28} className="text-blue-700" />
              إدارة صلاحيات النظام
            </h2>
            <div className="text-xs text-blue-800 bg-white px-5 py-2 rounded-2xl flex items-center gap-2 font-black border border-blue-100 shadow-sm">
              <Shield size={16} className="text-blue-600" />
              صلاحية المالك فقط
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-600 text-sm font-black border-b border-gray-200">
                  <th className="px-8 py-6">البيانات الشخصية</th>
                  <th className="px-8 py-6">نوع الحساب</th>
                  <th className="px-8 py-6">الحالة</th>
                  <th className="px-8 py-6 min-w-[300px]">الصلاحيات والأقسام</th>
                  <th className="px-8 py-6 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm font-bold">
                {users.map((u) => (
                  <tr key={u.id} className={`hover:bg-blue-50/20 transition-colors ${u.id === user.id ? 'bg-blue-50/50' : ''}`}>
                    <td className="px-8 py-6">
                      <div className="font-black text-gray-900 text-base">{u.name}</div>
                      <div className="text-xs text-gray-400 font-mono mt-0.5">{u.email}</div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black flex items-center gap-2 w-fit border ${
                        u.role === 'OWNER' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                        u.role === 'ADMIN' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                        'bg-gray-100 text-gray-600 border-gray-200'
                      }`}>
                        {u.role === 'OWNER' ? <Shield size={12} /> : <UserCog size={12} />}
                        {u.role === 'OWNER' ? 'المالك الرئيسي' : u.role === 'ADMIN' ? 'مسؤول (ADMIN)' : 'موظف'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-full text-xs font-black ${
                        u.isApproved ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700 animate-pulse'
                      }`}>
                        {u.isApproved ? 'حساب نشط' : 'قيد المراجعة'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      {u.id !== user.id && (
                        <div className="space-y-3 bg-white/50 p-4 rounded-2xl border border-gray-100 shadow-sm">
                          <div className="flex items-center gap-4">
                            <span className="text-xs text-gray-500 font-bold min-w-[80px]">الرتبة:</span>
                            <select 
                              className="text-xs border border-gray-200 rounded-xl p-2.5 flex-1 outline-none focus:ring-2 focus:ring-blue-600 bg-white font-black shadow-inner"
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                            >
                              <option value="USER">موظف (USER)</option>
                              <option value="ADMIN">أدمن (ADMIN) - مراجعة القسم</option>
                              <option value="OWNER">مالك (OWNER) - تحكم كامل</option>
                            </select>
                          </div>
                          {u.role === 'ADMIN' && (
                            <div className="flex items-center gap-4">
                              <span className="text-xs text-gray-500 font-bold min-w-[80px]">قسم المراجعة:</span>
                              <select 
                                className="text-xs border border-gray-200 rounded-xl p-2.5 flex-1 outline-none focus:ring-2 focus:ring-blue-600 bg-white font-black shadow-inner"
                                value={u.department || ''}
                                onChange={(e) => handleDeptChange(u.id, e.target.value)}
                              >
                                <option value="">تعيين قسم المسؤولية</option>
                                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                              </select>
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-8 py-6">
                      {u.id !== user.id ? (
                        <div className="flex justify-center gap-4">
                          {!u.isApproved && (
                            <button 
                              onClick={() => handleApproveUser(u.id)}
                              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl transition-all flex items-center gap-2 text-xs font-black shadow-lg"
                            >
                              <CheckCircle size={18} />
                              تفعيل
                            </button>
                          )}
                          <button 
                            onClick={() => handleRejectUser(u.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 p-3 rounded-xl transition-all border border-transparent hover:border-red-200 shadow-sm"
                            title="حذف الحساب"
                          >
                            <XCircle size={24} />
                          </button>
                        </div>
                      ) : (
                        <div className="text-center text-blue-500 font-black text-xs italic bg-blue-50 py-3 rounded-2xl border border-blue-100">أنت الآن تستخدم هذا الحساب</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
