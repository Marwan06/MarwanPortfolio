import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, ChevronLeft, ChevronRight, ExternalLink, Github, LayoutDashboard, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import DisplayControls from '../components/DisplayControls.jsx';
import { useI18n } from '../i18n.jsx';
import { getLocalizedProject, getProjectImages, getProjectSlug, projectDetails, projectDetailsAr } from '../projectContent';

export default function ProjectDetailsPage() {
  const { t, language } = useI18n();
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [state, setState] = useState('loading');
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    let active = true;
    api.getProjects().then((data) => {
      if (!active) return;
      const projects = Array.isArray(data) ? data : data?.projects || [];
      const found = projects.find((item) => getProjectSlug(item) === slug);
      setProject(found || null);
      setState(found ? 'ready' : 'not-found');
    }).catch(() => {
      if (active) setState('error');
    });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (project) { document.title = `${project.title} — Marwan Portfolio`; const meta = document.querySelector('meta[name=description]'); if (meta) meta.content = project.description || meta.content; } else if (slug) document.title = 'Project — Marwan Portfolio';
  }, [project, slug]);

  if (state === 'loading') return <main className="detail-state"><span className="spinner" /> {t('detail.loading')}</main>;
  if (state === 'error') return <main className="detail-state"><p>{t('detail.unavailable')}</p><Link className="btn btn-primary" to="/">{t('detail.back')}</Link></main>;
  if (state === 'not-found') return <main className="detail-state"><p>{t('detail.missing')}</p><Link className="btn btn-primary" to="/">{t('detail.back')}</Link></main>;

  const localizedProject = getLocalizedProject(project, language);
  const details = (language === 'ar' ? projectDetailsAr : projectDetails)[getProjectSlug(project)] || {};
  const gallery = getProjectImages(project);
  const caseStudy = { ...details, headline: project.headline || details.headline, overview: project.overview || details.overview, challenge: project.challenge || details.challenge, outcome: project.outcome || details.outcome, role: project.role || details.role, highlights: project.highlights?.length ? project.highlights : details.highlights, dataNote: project.dataNote || details.dataNote };
  const technologies = (project.techStack || []).map((item) => typeof item === 'string' ? item : item.name);

  return <main className="project-detail-page">
    <header className="detail-topbar wrap">
      <Link className="back-link-inline" to="/"><ArrowLeft size={16} /> {t('detail.back')}</Link>
      <span className="mono detail-index">{t('detail.caseStudy')} / {String(project.order || 1).padStart(2, '0')}</span><DisplayControls />
    </header>
    <section className="detail-hero wrap">
      <div className="detail-hero-copy">
        <span className="eyebrow">{details.eyebrow || project.projectType || (language === 'ar' ? 'مشروع مختار' : 'SELECTED PROJECT')}</span>
        <h1>{localizedProject.title}<span>.</span></h1>
        <p className="detail-headline">{caseStudy.headline || localizedProject.description}</p>
        <div className="detail-actions">
          {project.liveUrl && <a className="btn btn-primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">{t('detail.live')} <ExternalLink size={15} /></a>}
          {project.dashboardUrl && <a className="btn btn-outline" href={project.dashboardUrl} target="_blank" rel="noopener noreferrer">{t('detail.dashboard')} <LayoutDashboard size={15} /></a>}
          {project.githubUrl && <a className="detail-text-link" href={project.githubUrl} target="_blank" rel="noopener noreferrer"><Github size={15} /> {t('detail.source')} <ArrowUpRight size={14} /></a>}
        </div>
      </div>
      <div className="detail-hero-image"><img src={gallery[0]} alt={`${localizedProject.title} ${language === 'ar' ? 'صورة المشروع' : 'project preview'}`} /></div>
    </section>
    {gallery.length > 1 && <section className="detail-gallery wrap"><div className="gallery-heading"><span className="eyebrow">{language === 'ar' ? 'معرض الصور' : 'PROJECT GALLERY'}</span><span className="mono">{gallery.length} {language === 'ar' ? 'صور' : 'frames'}</span></div><div className="detail-gallery-grid">{gallery.map((src, index) => <button className="gallery-thumb" type="button" key={`${src}-${index}`} onClick={() => setLightbox(index)}><img src={src} alt={`${localizedProject.title} ${index + 1}`} loading="lazy" /><span>{String(index + 1).padStart(2, '0')}</span></button>)}</div></section>}
    {lightbox !== null && <div className="lightbox" role="dialog" aria-modal="true" aria-label={language === 'ar' ? 'عارض الصور' : 'Image viewer'} onMouseDown={e => e.target === e.currentTarget && setLightbox(null)}><button className="lightbox-close" onClick={() => setLightbox(null)} aria-label="Close"><X/></button><button className="lightbox-arrow lightbox-prev" onClick={() => setLightbox((lightbox - 1 + gallery.length) % gallery.length)} aria-label="Previous"><ChevronLeft/></button><img src={gallery[lightbox]} alt={`${localizedProject.title} ${lightbox + 1}`} /><button className="lightbox-arrow lightbox-next" onClick={() => setLightbox((lightbox + 1) % gallery.length)} aria-label="Next"><ChevronRight/></button><span className="lightbox-counter mono">{lightbox + 1} / {gallery.length}</span></div>}
    <section className="detail-content wrap">
      <div className="detail-main-column">
        <div className="detail-section"><span className="eyebrow">01 — {t('detail.overview')}</span><h2>{caseStudy.headline || project.title}</h2><p>{caseStudy.overview || project.description}</p></div>
        <div className="detail-section"><span className="eyebrow">02 — {t('detail.approach')}</span><h2>{t('detail.approach')}</h2><p>{caseStudy.challenge || project.description}</p></div>
        <div className="detail-section"><span className="eyebrow">03 — {t('detail.outcome')}</span><h2>{t('detail.outcome')}</h2><p>{caseStudy.outcome || project.description}</p></div>
      </div>
      <aside className="detail-sidebar">
        <div className="detail-fact"><span className="mono">{t('detail.role')}</span><strong>{caseStudy.role || project.projectType || (language === 'ar' ? 'تطوير الويب' : 'Web development')}</strong></div>
        <div className="detail-fact"><span className="mono">{t('detail.technologies')}</span><div className="tag-list">{technologies.map((item) => <span className="tag" key={item}>{item}</span>)}</div></div>
        <div className="detail-fact"><span className="mono">{t('detail.highlights')}</span><ul className="detail-highlights">{(caseStudy.highlights || []).map((item) => <li key={item}><Check size={14} />{item}</li>)}</ul></div>
        {caseStudy.dataNote && <div className="detail-note"><span className="mono">{t('detail.note')}</span><p>{caseStudy.dataNote}</p></div>}
      </aside>
    </section>
    <footer className="detail-footer wrap"><Link className="back-link-inline" to="/"><ArrowLeft size={16} /> {t('detail.explore')}</Link><span className="mono">MARWAN PORTFOLIO</span></footer>
  </main>;
}
