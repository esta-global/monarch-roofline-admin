import { useState } from 'react';
import { SITE_URL } from '../api';
import Icon from './Icon';

function NavButton({ icon, label, isActive, hasChildren, isOpen, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 px-3.5 py-3 text-left font-sans text-sm font-bold transition ${
        isActive
          ? 'bg-purple/10 text-purple'
          : 'bg-transparent text-ink hover:bg-page'
      }`}
    >
      <Icon name={icon} size={17} className="shrink-0 opacity-80" />
      <span className="flex-1">{label}</span>
      {hasChildren && (
        <Icon
          name={isOpen ? 'down' : 'right'}
          size={15}
          className="shrink-0 opacity-60"
        />
      )}
    </button>
  );
}

// Khulne/band hone wala menu (jaise "Pages" ya "Services") aur uske andar ke links
function NavGroup({ icon, label, links, view, onGo }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className={`rounded-xl transition ${isOpen ? 'bg-purple/6 pb-2' : ''}`}>
      <NavButton
        icon={icon}
        label={label}
        isActive={links.some(([key]) => key === view)}
        hasChildren
        isOpen={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      />
      {isOpen && (
        <div className="flex flex-col gap-0.5 px-2">
          {links.map(([key, linkLabel]) => (
            <button
              key={key}
              type="button"
              onClick={() => onGo(key)}
              className={`cursor-pointer rounded-lg border-0 px-5 py-2 text-left font-sans text-[13px] font-bold transition ${
                view === key
                  ? 'bg-white text-purple shadow-sm'
                  : 'bg-transparent text-muted hover:text-purple'
              }`}
            >
              {linkLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Sidebar({ view, caseStudies, services, onNavigate, onLogout, onClose }) {
  function go(nextView, sectionKey) {
    onNavigate(nextView, sectionKey);
    onClose();
  }

  return (
    <aside className="flex h-full w-64 flex-col bg-white">
      <div className="flex h-16 shrink-0 items-center justify-center bg-purple-dark px-5">
        <img
          src="/monarch-roofline-logo.webp"
          alt="Monarch Roofline"
          className="block h-6 max-w-full"
        />
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4 [scrollbar-width:thin] [scrollbar-color:var(--color-line)_transparent]">
        <NavButton
          icon="dashboard"
          label="Dashboard"
          isActive={view === 'dashboard'}
          onClick={() => go('dashboard')}
        />
        <NavButton
          icon="mail"
          label="Enquiries"
          isActive={view === 'enquiries'}
          onClick={() => go('enquiries')}
        />
        <NavButton
          icon="settings"
          label="Settings"
          isActive={view === 'settings'}
          onClick={() => go('settings')}
        />

        <NavGroup
          icon="pages"
          label="Pages"
          links={[
            ['home', 'Home Page'],
            ['aboutPage', 'About Page'],
            ['serviceAreas', 'Service Areas'],
            ['faqPage', 'FAQ Page'],
            ['contactPage', 'Contact Page'],
          ]}
          view={view}
          onGo={go}
        />
        <NavGroup
          icon="roof"
          label="Services"
          links={[
            ['serviceList', 'All Services'],
            ...services
              .filter((service) => service._id)
              .map((service) => [
                `service-${service._id}`,
                service.name || 'New service',
              ]),
          ]}
          view={view}
          onGo={go}
        />
        <NavGroup
          icon="folder"
          label="Case Studies"
          links={[
            ['caseStudies', 'All Case Studies'],
            ...caseStudies
              .filter((project) => project._id)
              .map((project) => [
                `case-${project._id}`,
                project.title || 'New case study',
              ]),
          ]}
          view={view}
          onGo={go}
        />
      </nav>

      <div className="flex flex-col gap-2 p-4">
        <a
          href={SITE_URL}
          target="_blank"
          className="flex items-center justify-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-bold text-muted no-underline hover:border-purple hover:text-purple"
        >
          <Icon name="external" size={15} />
          View website
        </a>
        <button
          type="button"
          onClick={onLogout}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-purple/10 px-4 py-2.5 font-sans text-sm font-bold text-purple hover:bg-purple/15"
        >
          <Icon name="logout" size={15} />
          Log out
        </button>
      </div>
    </aside>
  );
}

export default function Layout({
  view,
  caseStudies,
  services,
  onNavigate,
  onLogout,
  children,
}) {
  // Mobile par sidebar menu button se khulta hai
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <div className="fixed inset-y-0 left-0 z-30 hidden border-r border-line lg:block">
        <Sidebar
          caseStudies={caseStudies}
          services={services}
          view={view}
          onNavigate={onNavigate}
          onLogout={onLogout}
          onClose={() => {}}
        />
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 cursor-pointer border-0 bg-ink/40"
          />
          <div className="relative h-full w-64 shadow-2xl">
            <Sidebar
              caseStudies={caseStudies}
              services={services}
              view={view}
              onNavigate={onNavigate}
              onLogout={onLogout}
              onClose={() => setMenuOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="icon-button size-9 lg:hidden"
            aria-label="Open menu"
          >
            <Icon name="menu" size={18} />
          </button>
          <Icon name="menu" size={18} className="hidden text-muted lg:block" />
          <span className="text-sm font-bold text-ink">
            Monarch Roofline Workspace
          </span>
          <span className="ml-auto grid size-9 place-items-center rounded-full border-2 border-ink text-ink">
            <Icon name="person" size={18} />
          </span>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-5 text-xs text-muted sm:px-6 lg:px-8">
          <span>Copyright © {new Date().getFullYear()} Monarch Roofline</span>
          <span>
            Developed By{' '}
            <span className="font-semibold text-purple">Esta Global</span>
          </span>
        </footer>
      </div>
    </div>
  );
}
