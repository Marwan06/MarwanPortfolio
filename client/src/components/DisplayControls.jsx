import { Languages, Moon, Sun } from 'lucide-react';
import { useI18n } from '../i18n.jsx';

export default function DisplayControls() {
  const { language, theme, setLanguage, setTheme, t } = useI18n();
  return <div className="display-controls" aria-label="Display preferences">
    <button className="display-control" onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')} aria-label={`Switch language to ${t('language')}`} title={t('language')}><Languages size={15} /><span>{language === 'en' ? 'عربي' : 'EN'}</span></button>
    <button className="display-control" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? t('themeLight') : t('themeDark')} title={theme === 'dark' ? t('themeLight') : t('themeDark')}>{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}</button>
  </div>;
}
