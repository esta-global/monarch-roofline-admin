import { useEffect, useState } from 'react';
import { getHomePage } from './api';
import { caseStudyPage, sections, serviceAdminPage } from './sections';
import { confirmDialog } from './components/ConfirmDialog';
import Dashboard from './components/Dashboard';
import Enquiries from './components/Enquiries';
import Layout from './components/Layout';
import Login from './components/Login';
import PageEditor from './components/PageEditor';

// Sidebar ke pages. "settings" alag page hai, "page" wale sections apne page par, baaki sab Home Page par
const pages = {
  settings: {
    title: 'Settings',
    subtitle: 'Contact details shown across the website.',
    sections: sections.filter((section) => section.group === 'General'),
  },
  home: {
    title: 'Home Page',
    subtitle: 'Manage the sections of the Monarch Roofline home page.',
    sections: sections.filter(
      (section) => section.group !== 'General' && !section.page,
    ),
  },
  aboutPage: {
    title: 'About Page',
    subtitle: 'Manage the banner, content and Google text for the /about page.',
    sections: sections.filter((section) => section.page === 'aboutPage'),
  },
  faqPage: {
    title: 'FAQ Page',
    subtitle: 'Manage the questions, banner and Google text for the /faq page.',
    sections: sections.filter((section) => section.page === 'faqPage'),
  },
  contactPage: {
    title: 'Contact Page',
    subtitle: 'Manage the banner, cards, quote form, map and Google text for the /contact page.',
    sections: sections.filter((section) => section.page === 'contactPage'),
  },
  serviceAreas: {
    title: 'Service Areas Page',
    subtitle: 'Manage the banner, areas and Google text for the /service-areas page.',
    sections: sections.filter((section) => section.page === 'serviceAreas'),
  },
  caseStudies: {
    title: 'All Case Studies',
    subtitle: 'Add, remove or reorder case studies, and edit the text on the /case-studies page.',
    sections: sections.filter((section) => section.page === 'caseStudies'),
  },
  serviceList: {
    title: 'All Services',
    subtitle: 'Add, remove or reorder services, and edit the text on the /services page.',
    sections: sections.filter((section) => section.page === 'serviceList'),
  },
};

// Har case study ka apna page "case-<id>". Projects admin se badalte hain, isliye content se bante hain
function caseStudyPages(content) {
  return Object.fromEntries(
    content.caseStudies.items
      .filter((project) => project._id)
      .map((project) => [`case-${project._id}`, caseStudyPage(project)]),
  );
}

// Har service ka apna page "service-<id>", isi tarah content se
function servicePages(content) {
  return Object.fromEntries(
    content.serviceList.items
      .filter((service) => service._id)
      .map((service) => [`service-${service._id}`, serviceAdminPage(service)]),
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

  async function navigate(nextView, sectionKey = null) {
    if (
      nextView !== view &&
      isDirty &&
      !(await confirmDialog({
        title: 'Leave without saving?',
        message: 'Your unsaved changes on this page will be lost.',
        confirmLabel: 'Leave page',
        cancelLabel: 'Keep editing',
      }))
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

  const page = 
    pages[view] || caseStudyPages(content)[view] || servicePages(content)[view];

  return (
    <Layout
      view={view}
      caseStudies={content.caseStudies.items}
      services={content.serviceList.items}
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
        <Dashboard content={content} onNavigate={navigate} />
      )}
    </Layout>
  );
}
