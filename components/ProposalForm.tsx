
import React, { useState, useRef } from 'react';
import { DEPARTMENTS, MONTHS, Proposal } from '../types';
import { storage } from '../services/storage';
import { notificationService } from '../services/notification';
import { CheckCircle2, Upload, FileType, Image as ImageIcon, X, Send, MapPin, ClipboardList, Phone, User as UserIcon, Tag } from 'lucide-react';

const ProposalForm: React.FC = () => {
  const [formData, setFormData] = useState<Partial<Proposal>>({
    department: '',
    month: '',
    location: '',
    managerFeedback: 'قيد الانتظار',
    ticketNumber: ''
  });
  const [attachment, setAttachment] = useState<{name: string, data: string, type: string} | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setAttachment({
          name: file.name,
          data: base64,
          type: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // تم استبعاد ticketNumber من القائمة الإلزامية
    const requiredFields: (keyof Proposal)[] = [
      'proposalName', 'proposerName', 'sapNumber', 'phoneNumber', 
      'department', 'requirements', 'explanation', 'benefit', 
      'location', 'month', 'jobTitle'
    ];

    const isComplete = requiredFields.every(field => formData[field] && formData[field]?.toString().trim() !== '');

    if (!isComplete) {
      alert('يرجى ملء جميع البيانات الإلزامية قبل الإرسال');
      return;
    }

    setStatus('submitting');

    const newProposal: Proposal = {
      ...(formData as Proposal),
      id: crypto.randomUUID(),
      submittedAt: new Date().toLocaleString('ar-EG'),
      attachment: attachment?.data,
      attachmentName: attachment?.name,
      attachmentType: attachment?.type,
      managerFeedback: 'قيد الانتظار',
      ticketNumber: formData.ticketNumber || 'N/A' // قيمة افتراضية في حال لم يتم الإدخال
    };

    try {
      await storage.saveProposal(newProposal);
      await notificationService.sendProposalNotification(newProposal);
      setStatus('success');
      setFormData({
        department: '',
        month: '',
        location: '',
        managerFeedback: 'قيد الانتظار',
        ticketNumber: ''
      });
      setAttachment(null);
      setTimeout(() => setStatus('idle'), 5000);
    } catch (err) {
      setStatus('error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const inputClass = "w-full p-3 bg-white/60 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all outline-none text-right font-medium shadow-sm";
  const labelClass = "flex items-center gap-2 mb-1.5 text-xs font-black text-blue-900 text-right uppercase tracking-wide";

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <div className="bg-white/90 backdrop-blur-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/20">
        <div className="bg-gradient-to-r from-blue-900 to-blue-700 p-8 flex items-center justify-between">
          <div className="text-right">
            <h2 className="text-3xl font-black text-white">تقديم مقترح جديد</h2>
            <p className="text-blue-100 text-sm mt-1">نسعى دائماً لتطوير مخازن الإنتاج التام من خلال أفكاركم</p>
          </div>
          <img src="logo.png" alt="Logo" className="h-20 w-auto brightness-0 invert opacity-90" />
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8">
          {status === 'success' && (
            <div className="bg-green-100 border border-green-300 text-green-800 p-4 rounded-2xl flex items-center gap-3 animate-bounce">
              <CheckCircle2 className="text-green-600 flex-shrink-0" />
              <span className="font-bold">تم إرسال مقترحك بنجاح! سيتم مراجعته من قبل إدارة القسم.</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div className="col-span-full">
              <label className={labelClass}><ClipboardList size={14} /> إسم الإقتراح <span className="text-red-500 mr-1">*</span></label>
              <input name="proposalName" value={formData.proposalName || ''} onChange={handleChange} className={inputClass} placeholder="عنوان مختصر يصف الفكرة" required />
            </div>
            
            <div>
              <label className={labelClass}><UserIcon size={14} /> إسم مقدم الإقتراح <span className="text-red-500 mr-1">*</span></label>
              <input name="proposerName" value={formData.proposerName || ''} onChange={handleChange} className={inputClass} required />
            </div>
            
            <div>
              <label className={labelClass}><Tag size={14} /> رقم الساب (SAP) <span className="text-red-500 mr-1">*</span></label>
              <input name="sapNumber" value={formData.sapNumber || ''} onChange={handleChange} className={inputClass} required />
            </div>
            
            <div>
              <label className={labelClass}><Phone size={14} /> رقم التليفون <span className="text-red-500 mr-1">*</span></label>
              <input name="phoneNumber" value={formData.phoneNumber || ''} onChange={handleChange} className={inputClass} required />
            </div>
            
            <div>
              <label className={labelClass}>الإدارة / القسم <span className="text-red-500 mr-1">*</span></label>
              <select name="department" value={formData.department || ''} onChange={handleChange} className={inputClass} required>
                <option value="">اختر القسم المختص</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className={labelClass}><MapPin size={14} /> مكان التنفيذ <span className="text-red-500 mr-1">*</span></label>
              <input name="location" value={formData.location || ''} onChange={handleChange} className={inputClass} placeholder="الموقع الفعلي لتطبيق الفكرة" required />
            </div>

            <div>
              <label className={labelClass}>الشهر <span className="text-red-500 mr-1">*</span></label>
              <select name="month" value={formData.month || ''} onChange={handleChange} className={inputClass} required>
                <option value="">اختر الشهر الحالي</option>
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            
            <div>
              <label className={labelClass}>الوظيفة <span className="text-red-500 mr-1">*</span></label>
              <input name="jobTitle" value={formData.jobTitle || ''} onChange={handleChange} className={inputClass} required />
            </div>

            <div>
              <label className={labelClass}>رقم التكت سستم (اختياري)</label>
              <input name="ticketNumber" value={formData.ticketNumber || ''} onChange={handleChange} className={inputClass} placeholder="ID التكت" />
            </div>
          </div>

          <div className="space-y-6 border-t border-gray-100 pt-8">
            <div>
              <label className={labelClass}>شرح مبسط للاقتراح <span className="text-red-500 mr-1">*</span></label>
              <textarea name="explanation" value={formData.explanation || ''} onChange={handleChange} className={`${inputClass} h-32 resize-none`} placeholder="اشرح لنا الفكرة بالتفصيل..." required />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                 <label className={labelClass}>متطلبات تنفيذ الفكرة <span className="text-red-500 mr-1">*</span></label>
                 <textarea name="requirements" value={formData.requirements || ''} onChange={handleChange} className={`${inputClass} h-32 resize-none`} placeholder="الأدوات أو الموارد اللازمة" required />
               </div>
               <div>
                 <label className={labelClass}>العائد من الإقتراح <span className="text-red-500 mr-1">*</span></label>
                 <textarea name="benefit" value={formData.benefit || ''} onChange={handleChange} className={`${inputClass} h-32 resize-none`} placeholder="ما النتيجة المتوقعة؟" required />
               </div>
            </div>
          </div>

          <div className="space-y-4 border-t border-gray-100 pt-8 text-right">
            <label className={labelClass}>المرفقات والمستندات (اختياري)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all ${attachment ? 'border-blue-600 bg-blue-50/50' : 'border-gray-200 hover:border-blue-400 hover:bg-gray-50'}`}
            >
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,.xlsx,.xls,.csv,.pdf" />
              {attachment ? (
                <div className="flex items-center gap-4 w-full bg-white p-4 rounded-2xl shadow-md border border-blue-200">
                  <div className="bg-blue-600 p-3 rounded-xl text-white">
                    {attachment.type.startsWith('image/') ? <ImageIcon size={24} /> : <FileType size={24} />}
                  </div>
                  <span className="flex-1 text-sm font-bold truncate text-gray-800">{attachment.name}</span>
                  <button type="button" onClick={(e) => { e.stopPropagation(); setAttachment(null); }} className="p-2 hover:bg-red-50 rounded-xl text-red-500 transition-colors">
                    <X size={24} />
                  </button>
                </div>
              ) : (
                <>
                  <Upload size={48} className="text-blue-600 mb-4" />
                  <p className="text-gray-600 font-black">اسحب وأفلت الملفات هنا أو انقر للاختيار</p>
                  <p className="text-gray-400 text-xs mt-2">صور، إكسيل، أو PDF (بحد أقصى 10 ميجابايت)</p>
                </>
              )}
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              disabled={status === 'submitting'}
              className={`w-full bg-blue-700 hover:bg-blue-800 text-white font-black py-5 px-10 rounded-[1.5rem] shadow-2xl transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-4 text-2xl ${status === 'submitting' ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {status === 'submitting' ? (
                <>
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-white/30 border-t-white"></div>
                  جاري الإرسال...
                </>
              ) : (
                <>
                  <Send size={28} />
                  إرسال المقترح الآن
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProposalForm;
