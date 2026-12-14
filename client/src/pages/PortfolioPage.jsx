import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  Github,
  LayoutDashboard,
  Mail,
  Menu,
  Monitor,
  Send,
  Server,
  Workflow,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import DisplayControls from "../components/DisplayControls.jsx";
import { useI18n } from "../i18n.jsx";
import { api } from "../api";
import { profile, skillGroups } from "../content";
import {
  getLocalizedProject,
  getProjectImage,
  getProjectSlug,
} from "../projectContent";
const cx = (...v) => v.filter(Boolean).join(" ");
function SectionTitle({ eyebrow, title, text }) {
  return (
    <div className="section-title">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}
function IconFor({ icon }) {
  const map = { layout: Code2, server: Server, workflow: Workflow };
  const Icon = map[icon] || Code2;
  return <Icon size={20} />;
}
export default function PortfolioPage() {
  const { t, language } = useI18n();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [site, setSite] = useState(profile);
  const [projectState, setProjectState] = useState("loading");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [form, setForm] = useState({
    name: "",
    email: "",
    type: "Job offer",
    message: "",
    honeypot: "",
  });
  const [formState, setFormState] = useState("idle");
  const [formError, setFormError] = useState("");
  const openProject = (project) => {
    navigate(`/projects/${getProjectSlug(project)}`);
  };
  const handleProjectCardKeyDown = (event, project) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProject(project);
    }
  };
  useEffect(() => {
    let active = true;
    Promise.all([api.getProjects(), api.getSettings()])
      .then(([data, settings]) => {
        if (!active) return;
        setProjects(Array.isArray(data) ? data : data?.projects || []);
        if (settings && Object.keys(settings).length)
          setSite((prev) => ({ ...prev, ...settings }));
        setProjectState("ready");
      })
      .catch(() => {
        if (active) setProjectState("error");
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (site.seoTitle) document.title = site.seoTitle;
    if (site.seoDescription) {
      const meta = document.querySelector("meta[name=description]");
      if (meta) meta.content = site.seoDescription;
    }
  }, [site.seoTitle, site.seoDescription]);
  useEffect(() => {
    document.documentElement.classList.add("reveal-ready");
    const items = [...document.querySelectorAll(".reveal")];
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return () => document.documentElement.classList.remove("reveal-ready");
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.14, rootMargin: "0px 0px -40px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("reveal-ready");
    };
  }, []);
  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(
          max > 0
            ? Math.min(100, Math.max(0, (window.scrollY / max) * 100))
            : 0,
        );
      });
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);
  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (formState === "error") {
      setFormState("idle");
      setFormError("");
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormState("sending");
    try {
      await api.sendMessage(form);
      setFormState("success");
      setForm({
        name: "",
        email: "",
        type: "Job offer",
        message: "",
        honeypot: "",
      });
    } catch (err) {
      setFormError(err.message);
      setFormState("error");
    }
  };
  const cvReady = site.cvUrl && site.cvUrl !== "#";
  return (
    <>
      <a className="skip-link" href="#top">
        Skip to content
      </a>
      <main id="top" className="min-h-screen overflow-hidden">
        <div
          className="scroll-progress"
          style={{ width: `${scrollProgress}%` }}
          role="progressbar"
          aria-label={
            language === "ar" ? "تقدم قراءة الصفحة" : "Page reading progress"
          }
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={Math.round(scrollProgress)}
        />
        <header className="site-header">
          <a className="brand" href="#top">
            <span>&lt;</span>
            {site.name.replaceAll(" ", "")}
            <span> /&gt;</span>
          </a>
          <button
            aria-label={
              menuOpen
                ? language === "ar"
                  ? "إغلاق القائمة"
                  : "Close navigation"
                : language === "ar"
                  ? "فتح القائمة"
                  : "Open navigation"
            }
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
          <nav
            className={cx("nav-links", menuOpen && "nav-open")}
            aria-label={
              language === "ar" ? "القائمة الرئيسية" : "Main navigation"
            }
          >
            {[
              [t("nav.about"), "about"],
              [t("nav.skills"), "skills"],
              [t("nav.projects"), "projects"],
              [t("nav.contact"), "contact"],
            ].map(([name, id]) => (
              <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>
                {name}
              </a>
            ))}
            <a className="nav-admin" href="/admin/login">
              {t("nav.admin")} <ArrowUpRight size={14} />
            </a>
          </nav>
          <a
            className="nav-github"
            href={site.github}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={16} /> GitHub <ArrowUpRight size={14} />
          </a>
          <DisplayControls />
        </header>
        <section className="hero wrap premium-hero">
          <div className="hero-copy">
            <div className="hero-kicker mono">
              <span className="kicker-line" />{" "}
              {site.heroEyebrow || t("hero.available")}{" "}
              <span className="kicker-status">01</span>
            </div>
            <div className="status-line">
              <span className="status-dot" />
              {t("hero.available")}
            </div>
            <p className="eyebrow intro-eyebrow">
              <span /> {t("hero.greeting")}
            </p>
            <h1>
              {site.heroTitleBefore || t("hero.titleBefore")}{" "}
              <em>{site.heroTitleAfter || t("hero.titleAfter")}</em>
            </h1>
            <p className="hero-intro">
              {language === "ar"
                ? site.heroIntroAr ||
                  "أبني تطبيقات ويب متجاوبة ولوحات تحكم تفاعلية باستخدام React.js وLaravel وأدوات JavaScript الحديثة."
                : site.intro}
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#projects">
                {t("hero.viewProjects")} <ArrowDown size={17} />
              </a>
              <a
                className="btn btn-outline"
                href={cvReady ? site.cvUrl : "#contact"}
                onClick={
                  !cvReady
                    ? (e) => {
                        e.preventDefault();
                        document
                          .querySelector("#contact")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }
                    : undefined
                }
                target={cvReady ? "_blank" : undefined}
                rel={cvReady ? "noreferrer" : undefined}
              >
                {cvReady
                  ? language === "ar"
                    ? "تحميل السيرة الذاتية"
                    : "Download CV"
                  : t("hero.talk")}{" "}
                <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="hero-foot">
              {site.location && (
                <>
                  <span className="mono">{t("hero.basedIn")}</span>
                  <span>{site.location}</span>
                  <span className="hero-separator" />
                </>
              )}
              <span className="mono">{t("hero.availableFor")}</span>
              <span>{t("hero.opportunities")}</span>
            </div>
          </div>
          <div className="code-window">
            <div className="window-bar">
              <div className="window-dots">
                <i />
                <i />
                <i />
              </div>
              <span>developer.js</span>
              <span className="window-icon">
                <Code2 size={14} />
              </span>
            </div>
            <div className="code-body">
              <div className="code-comment">// a little about me</div>
              <div>
                <span className="syntax-purple">const</span>{" "}
                <span className="syntax-blue">developer</span> = {"{"}
              </div>
              <div className="indent">
                <span className="syntax-teal">name</span>:{" "}
                <span className="syntax-yellow">'{site.name}'</span>,
              </div>
              <div className="indent">
                <span className="syntax-teal">role</span>:{" "}
                <span className="syntax-yellow">
                  '{site.role || "Full Stack Developer"}'
                </span>
                ,
              </div>
              <div className="indent">
                <span className="syntax-teal">mindset</span>:{" "}
                <span className="syntax-yellow">'always learning'</span>,
              </div>
              <div className="indent">
                <span className="syntax-teal">passions</span>: [
              </div>
              <div className="indent2">
                <span className="syntax-yellow">'building useful things',</span>
              </div>
              <div className="indent2">
                <span className="syntax-yellow">'pixel-perfect details'</span>
              </div>
              <div className="indent">]</div>
              <div>{"}"};</div>
              <div className="code-bottom">
                <span>
                  <i /> open to new opportunities
                </span>
                <span>UTF-8&nbsp; · &nbsp;JavaScript</span>
              </div>
            </div>
          </div>
          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
        </section>
        {projects[0] && (
          <section className="featured-project wrap reveal">
            <div className="featured-copy">
              <span className="eyebrow">
                {language === "ar" ? "المشروع المميز" : "FEATURED BUILD"}
              </span>
              <h2>
                {getLocalizedProject(projects[0], language).title}
                <span>.</span>
              </h2>
              <p>{getLocalizedProject(projects[0], language).description}</p>
              <Link
                className="btn btn-primary"
                to={`/projects/${getProjectSlug(projects[0])}`}
              >
                {t("projects.caseStudy")} <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="featured-media">
              <img
                src={getProjectImage(projects[0])}
                alt="Featured project preview"
                loading="eager"
                decoding="async"
              />
              <span className="featured-index mono">
                01 / {String(projects.length).padStart(2, "0")}
              </span>
            </div>
          </section>
        )}
        <section className="section wrap reveal" id="about">
          <SectionTitle
            eyebrow={t("about.eyebrow")}
            title={t("about.title")}
            text={t("about.subtitle")}
          />
          <div className="about-grid">
            <div className="about-main">
              <p>
                {language === "ar"
                  ? "أنا مطور ويب متكامل مبتدئ أركز على بناء واجهات متجاوبة ولوحات تحكم تفاعلية وتطبيقات ويب عملية. تشمل مشاريعي التجارة الإلكترونية والرعاية الصحية وتوزيع المنتجات الدوائية وإدارة المطاعم، مما منحني خبرة في تطوير الواجهات وربط الواجهات البرمجية وتدفقات العمل المعتمدة على البيانات."
                  : site.about}
              </p>
              <p>
                {language === "ar"
                  ? "أستمتع بالرحلة الكاملة لتحويل الفكرة إلى منتج مفيد: تشكيل الواجهة وربط البيانات والمنطق خلفها وتحسين التفاصيل التي تجعل التجربة واضحة وموثوقة."
                  : "I enjoy the full journey of turning an idea into a useful product: shaping the interface, connecting the data and logic behind it, and refining the details that make the experience feel clear and reliable."}
              </p>
              <div className="about-points">
                <span>
                  <Check size={15} /> {t("about.point1")}
                </span>
                <span>
                  <Check size={15} /> {t("about.point2")}
                </span>
                <span>
                  <Check size={15} /> {t("about.point3")}
                </span>
              </div>
              <a href="#contact" className="text-link">
                {t("about.link")} <ArrowRight size={16} />
              </a>
            </div>
            <div className="about-note">
              <span className="note-mark">“</span>
              <p>{t("about.quote")}</p>
              <span className="mono">{t("about.quoteLabel")}</span>
            </div>
          </div>
        </section>
        <section className="section wrap reveal" id="skills">
          <SectionTitle
            eyebrow={t("skills.eyebrow")}
            title={t("skills.title")}
            text={t("skills.subtitle")}
          />
          <div className="skill-grid">
            {skillGroups.map((group, i) => (
              <article className="skill-card" key={group.title}>
                <div className="skill-top">
                  <span className="skill-icon">
                    <IconFor icon={group.icon} />
                  </span>
                  <span className="mono">0{i + 1}</span>
                </div>
                <h3>{group.title}</h3>
                <p>
                  {language === "ar"
                    ? {
                        Frontend: "بناء واجهات متجاوبة للويب.",
                        Backend:
                          "ربط الواجهات بالواجهات البرمجية ومنطق التطبيق.",
                        "Data & workflow":
                          "العمل مع التخزين والواجهات البرمجية وتدفقات المنتجات.",
                      }[group.title] || group.description
                    : group.description}
                </p>
                <div className="tag-list">
                  {group.items.map((x) => (
                    <span className="tag" key={x}>
                      {x}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="section wrap process-section reveal" id="process">
          <SectionTitle
            eyebrow={t("process.eyebrow")}
            title={t("process.title")}
            text={t("process.subtitle")}
          />
          <div className="process-grid">
            <article className="process-card">
              <span className="process-number mono">01</span>
              <h3>{t("process.understand")}</h3>
              <p>{t("process.understandText")}</p>
            </article>
            <article className="process-card">
              <span className="process-number mono">02</span>
              <h3>{t("process.build")}</h3>
              <p>{t("process.buildText")}</p>
            </article>
            <article className="process-card">
              <span className="process-number mono">03</span>
              <h3>{t("process.refine")}</h3>
              <p>{t("process.refineText")}</p>
            </article>
          </div>
        </section>
        <section className="section wrap reveal" id="projects">
          <div className="project-heading">
            <SectionTitle
              eyebrow={t("projects.eyebrow")}
              title={t("projects.title")}
              text={t("projects.subtitle")}
            />
            <span className="project-count mono">
              {String(projects.length).padStart(2, "0")}{" "}
              {language === "ar" ? "مشاريع" : "PROJECTS"}
            </span>
          </div>
          {projectState === "loading" && (
            <div className="state-card">
              <span className="spinner" /> {t("projects.loading")}
            </div>
          )}
          {projectState === "error" && (
            <div className="state-card state-error">
              <Code2 /> {t("projects.unavailable")}
            </div>
          )}
          {projectState === "ready" && projects.length === 0 && (
            <div className="state-card">{t("projects.empty")}</div>
          )}
          {projectState === "ready" && projects.length > 0 && (
            <div className="projects-grid">
              {projects.map((project, i) => (
                <article
                  className="project-card"
                  key={project._id || project.id || i}
                  role="link"
                  tabIndex={0}
                  aria-label={`${language === "ar" ? "فتح دراسة مشروع" : "Open case study"}: ${getLocalizedProject(project, language).title}`}
                  onClick={(event) => {
                    if (
                      event.target.closest("a, button, input, textarea, select")
                    )
                      return;
                    openProject(project);
                  }}
                  onKeyDown={(event) =>
                    handleProjectCardKeyDown(event, project)
                  }
                >
                  <div className="project-preview">
                    <img
                      className="project-image"
                      src={project.imageUrl || getProjectImage(project)}
                      alt={`${getLocalizedProject(project, language).title} preview`}
                      onError={(event) => {
                        if (
                          !event.currentTarget.src.endsWith("/og-image.png")
                        ) {
                          event.currentTarget.src = "/og-image.png";
                        }
                      }}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="project-preview-shade" />
                    <div className="preview-code-window" aria-hidden="true">
                      <div className="preview-window-bar">
                        <span className="preview-window-dots">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span className="preview-window-title mono">
                          {String(project.title || "project")
                            .toLowerCase()
                            .replaceAll(" ", "-")}
                        </span>
                      </div>
                      <div className="preview-code-body mono">
                        <div>
                          <span className="syntax-purple">const</span>{" "}
                          <span className="syntax-teal">project</span> ={" "}
                          <span className="syntax-yellow">
                            {JSON.stringify(
                              getLocalizedProject(project, language).title ||
                                project.title ||
                                "Project",
                            )}
                          </span>
                          ;
                        </div>
                        <div>
                          <span className="syntax-purple">stack</span> = [
                          <span className="syntax-yellow">
                            {(project.techStack || [])
                              .slice(0, 4)
                              .map((item) =>
                                JSON.stringify(
                                  typeof item === "string" ? item : item?.name,
                                ),
                              )
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                          ];
                        </div>
                      </div>
                    </div>
                    <span className="project-number">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="project-content">
                    {project.projectType && (
                      <span className="project-type">
                        {project.projectType}
                      </span>
                    )}
                    <div className="project-title-row">
                      <h3>{getLocalizedProject(project, language).title}</h3>
                      {project.liveUrl && (
                        <a
                          aria-label={`Visit ${project.title}`}
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink size={17} />
                        </a>
                      )}
                    </div>
                    <p>{getLocalizedProject(project, language).description}</p>
                    <div className="tag-list">
                      {(project.techStack || []).map((x, j) => (
                        <span className="tag" key={j}>
                          {typeof x === "string" ? x : x.name}
                        </span>
                      ))}
                    </div>
                    <div className="project-links">
                      <Link to={`/projects/${getProjectSlug(project)}`}>
                        <ArrowUpRight size={15} /> {t("projects.caseStudy")}
                      </Link>
                      {(project.githubUrl || project.repoUrl) && (
                        <a
                          href={project.githubUrl || project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Github size={15} /> {t("projects.source")}
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Monitor size={14} /> {t("projects.live")}
                        </a>
                      )}
                      {project.dashboardUrl && (
                        <a
                          href={project.dashboardUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <LayoutDashboard size={14} />{" "}
                          {t("projects.dashboard")}
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <section className="section wrap contact-section reveal" id="contact">
          <SectionTitle
            eyebrow={t("contact.eyebrow")}
            title={t("contact.title")}
            text={t("contact.subtitle")}
          />
          <div className="contact-grid">
            <div className="contact-aside">
              <div className="contact-callout">
                <span className="contact-callout-icon">
                  <Mail size={19} />
                </span>
                <h3>{t("contact.talk")}</h3>
                <p>{t("contact.open")}</p>
                <a href={`mailto:${site.email}`}>
                  {site.email}
                  <ArrowUpRight size={14} />
                </a>
              </div>
              <div className="social-links">
                {site.github && (
                  <a href={site.github} target="_blank" rel="noreferrer">
                    <Github size={17} /> GitHub <ArrowUpRight size={14} />
                  </a>
                )}
                {site.linkedin && (
                  <a href={site.linkedin} target="_blank" rel="noreferrer">
                    <BriefcaseBusiness size={17} /> LinkedIn{" "}
                    <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
            </div>
            <form className="contact-form" onSubmit={submit}>
              <div className="form-row">
                <label>
                  {t("contact.name")}
                  <input
                    name="name"
                    value={form.name}
                    onChange={update}
                    placeholder={language === "ar" ? "الاسم" : "Jane Smith"}
                    maxLength={120}
                    required
                    autoComplete="name"
                  />
                </label>
                <label>
                  {t("contact.email")}
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={update}
                    placeholder="jane@example.com"
                    maxLength={254}
                    required
                    autoComplete="email"
                  />
                </label>
              </div>
              <label>
                {t("contact.subject")}
                <span className="select-wrap">
                  <select name="type" value={form.type} onChange={update}>
                    <option value="Job offer">{t("contact.job")}</option>
                    <option value="Freelance">{t("contact.freelance")}</option>
                    <option value="Other">{t("contact.other")}</option>
                  </select>
                  <ChevronDown size={15} />
                </span>
              </label>
              <label>
                {t("contact.message")}
                <textarea
                  name="message"
                  value={form.message}
                  onChange={update}
                  placeholder={
                    language === "ar"
                      ? "اكتب نبذة عن مشروعك…"
                      : "Tell me a little about it…"
                  }
                  rows="4"
                  maxLength={5000}
                  required
                />
                <span className="field-hint">
                  {form.message.length}/5000{" "}
                  {language === "ar" ? "حرف" : "characters"}
                </span>
              </label>
              <label className="honeypot" aria-hidden="true">
                {language === "ar" ? "الموقع الإلكتروني" : "Website"}
                <input
                  name="honeypot"
                  tabIndex="-1"
                  autoComplete="off"
                  value={form.honeypot}
                  onChange={update}
                />
              </label>
              {formState === "success" && (
                <p className="form-success" role="status">
                  <Check size={17} /> {t("contact.success")}
                </p>
              )}
              {formState === "error" && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}
              <button
                className="btn btn-primary send-btn"
                type="submit"
                disabled={formState === "sending"}
              >
                {formState === "sending"
                  ? t("contact.sending")
                  : t("contact.send")}{" "}
                <Send size={15} />
              </button>
            </form>
          </div>
        </section>
        <footer className="footer wrap">
          <a className="brand" href="#top">
            <span>&lt;</span>
            {site.name.replaceAll(" ", "")}
            <span> /&gt;</span>
          </a>
          <span>
            {language === "ar"
              ? "صُمم وبُني بفضول"
              : "Designed & built with curiosity"}{" "}
            <span className="footer-heart">♥</span>
          </span>
          <span className="mono">
            © {new Date().getFullYear()} {site.name.toUpperCase()}
          </span>
        </footer>
      </main>
    </>
  );
}
