import { useEffect, useState } from 'react';
import { Check, Save } from 'lucide-react';
import { api } from '../api';

const fields = [
  ['name', 'Name', 'الاسم'], ['role', 'Role', 'المسمى الوظيفي'], ['intro', 'Intro (English)', 'الوصف بالإنجليزية'], ['about', 'About', 'نبذة عنك'], ['location', 'Location', 'الموقع'], ['email', 'Email', 'البريد الإلكتروني'], ['github', 'GitHub URL', 'رابط GitHub'], ['linkedin', 'LinkedIn URL', 'رابط LinkedIn'], ['cvUrl', 'CV URL', 'رابط السيرة الذاتية'], ['availability', 'Availability badge', 'حالة التوفر'], ['heroEyebrow', 'Hero eyebrow', 'العنوان الصغير في Hero'], ['heroTitleBefore', 'Hero title — first part', 'الجزء الأول من عنوان Hero'], ['heroTitleAfter', 'Hero title — accent part', 'الجزء المميز من عنوان Hero'], ['heroIntroAr', 'Hero intro (Arabic)', 'وصف Hero بالعربية'], ['seoTitle', 'SEO title', 'عنوان SEO'], ['seoDescription', 'SEO description', 'وصف SEO'], ['ogImage', 'Open Graph image URL', 'رابط صورة المشاركة']];

export default function SiteSettingsPanel({ initial = {}, language, onSaved }) {
  const [draft, setDraft] = useState(initial); const [saving, setSaving] = useState(false); const [notice, setNotice] = useState('');
  useEffect(() => setDraft(initial || {}), [initial]);
  const ar = language === 'ar';
  const change = (key, value) => setDraft(prev => ({ ...prev, [key]: value }));
  const save = async e => { e.preventDefault(); setSaving(true); setNotice(''); try { const result = await api.updateSettings(draft); setDraft(result); onSaved?.(result); setNotice(ar ? 'تم حفظ إعدادات الموقع.' : 'Site settings saved.'); } catch (error) { setNotice(error.message); } finally { setSaving(false); } };
  return <form className="settings-panel" onSubmit={save}><div className="settings-panel-intro"><div><span className="eyebrow">{ar ? 'هوية الموقع وSEO' : 'SITE IDENTITY & SEO'}</span><h2>{ar ? 'إعدادات الموقع' : 'Site settings'}</h2><p>{ar ? 'عدّل البيانات الأساسية والـ Hero وبيانات محركات البحث من مكان واحد.' : 'Edit the profile, hero, and search metadata from one place.'}</p></div><button className="btn btn-primary" disabled={saving}><Save size={15}/>{saving ? (ar ? 'جارٍ الحفظ…' : 'Saving…') : (ar ? 'حفظ الإعدادات' : 'Save settings')}</button></div>{notice && <div className="notice" role="status">{notice}<Check size={15}/></div>}<div className="settings-grid">{fields.map(([key, en, arLabel]) => <label key={key}>{ar ? arLabel : en}{['intro','about','heroIntroAr','seoDescription'].includes(key) ? <textarea rows={key === 'about' || key === 'seoDescription' ? 4 : 3} value={draft[key] || ''} onChange={e => change(key, e.target.value)} /> : <input value={draft[key] || ''} onChange={e => change(key, e.target.value)} />}</label>)}</div></form>;
}
