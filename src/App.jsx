import { useEffect, useState } from 'react';
import { getHomePage } from './api';
import { caseStudyPage, sections, servicePages } from './sections';
import Dashboard from './components/Dashboard';
import Enquiries from './components/Enquiries';
import Layout from './components/Layout';
import Login from './components/Login';
import PageEditor from './components/PageEditor';

// Sidebar ke pages. "settings" alag page hai, "page" wale sections apne page par, baaki sab Home Page par
const pages = {
  settings: {
    title: 'Settings',
    subtitle: 'Contact details jo poori website par dikhte hain.',
    sections: sections.filter((section) => section.group === 'General'),
  },
  home: {
    title: 'Home Page',
    subtitle: 'Monarch Roofline homepage ke sections manage karein.',
    sections: sections.filter(
      (section) => section.group !== 'General' && !section.page,
    ),
  },
  caseStudies: {
    title: 'All Case Studies',
    subtitle: 'Case studies ki list: naya project jodein, hatayein ya order badlein.',
    sections: sections.filter((section) => section.page === 'caseStudies'),
  },
  ...Object.fromEntries(
    servicePages.map((page) => [
      page.key,
      {
        title: page.title,
        subtitle: `${page.path} service page ke sections manage karein.`,
        sections: sections.filter((section) => section.page === page.key),
      },
    ]),
  ),
};

// Har case study ka apna page "case-<id>". Projects admin se badalte hain, isliye content se bante hain
function caseStudyPages(content) {
  return Object.fromEntries(
    content.caseStudies.items
      .filter((project) => project._id)
      .map((project) => [`case-${project._id}`, caseStudyPage(project)]),
  );
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [content, setContent] = useState(null);
  // 'dashboard', 'settings', 'home', 'case-<id>' waghera. URL (#home) mein bhi, taake refresh par wahi page khule.
  // Galat page ho to neeche Dashboard dikhta hai
  const [view, setView] = useState(() => location.hash.slice(1) || 'dashboard');
  // Dashboard se kisi section par click karein to Home Page par wahin scroll
  const [scrollTo, setScrollTo] = useState(null);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (token) getHomePage().then(setContent);
  }, [token]);

  useEffect(() => {
    if (!scrollTo) return;
    document
      .getElementById(`section-${scrollTo}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setScrollTo(null);
  }, [scrollTo, view]);

  function navigate(nextView, sectionKey = null) {
    if (
      nextView !== view &&
      isDirty &&
      !confirm('Changes save nahi hue. Phir bhi aage jana hai?')
    ) {
      return;
    }
    if (nextView !== view) {
      setIsDirty(false);
      window.scrollTo(0, 0);
    }
    setView(nextView);
    history.replaceState(null, '', `#${nextView}`);
    setScrollTo(sectionKey);
  }

  function logout() {
    localStorage.removeItem('token');
    setToken(null);
  }

  if (!token) return <Login onLogin={setToken} />;

  if (!content) {
    return (
      <div className="grid min-h-screen place-items-center text-muted">
        Loading...
      </div>
    );
  }

  const page = pages[view] || caseStudyPages(content)[view];

  return (
    <Layout
      view={view}
      caseStudies={content.caseStudies.items}
      onNavigate={navigate}
      onLogout={logout}
    >
      {view === 'enquiries' ? (
        <Enquiries />
      ) : page ? (
        // key badalne se form naye page ke data ke saath dobara banta hai
        <PageEditor
          key={view}
          page={page}
          content={content}
          onSaved={setContent}
          onDirtyChange={setIsDirty}
          onBack={() => navigate('dashboard')}
        />
      ) : (
        <Dashboard onViewAll={() => navigate('enquiries')} />
      )}
    </Layout>
  );
}
