// Admin panel ke saare forms isi list se bante hain.
// Naya field chahiye? Section ke "fields" mein ek line jodo (aur API ke homePageModal.js mein bhi).
//
// Field types:
//   (kuch nahi)  -> ek line ka text
//   'textarea'   -> lamba text
//   'image'      -> photo upload
//   'list'       -> text ki list, ek line mein ek item
//   'items'      -> cards ki list (jaise case studies), har card ke apne fields
//
// Rang, icons aur design website (frontend) khud sambhalti hai. Yahan sirf text aur photos hain.
// "group" dashboard par sections ko group karta hai, "cover" card ki photo hai (na ho to section ki pehli photo).
// "page" wale sections Home Page par nahi, us service page par dikhte hain (neeche servicePages).

const headingHint = 'Aakhri 2 shabd website par rangeen dikhenge';
const paragraphHint = 'Naya paragraph shuru karne ke liye ek khali line chhodein';

// Website ke service pages. Naya page? Yahan ek line jodo, aur API mein uske 3 sections
// (jaise rubberHero, rubberContent, rubberTestimonials) homePageModal.js aur homePageDefaults.js mein.
export const servicePages = [
  // label = sidebar ke "Services" menu mein naam
  {
    key: 'guttering',
    label: 'Guttering',
    title: 'Guttering Page',
    path: '/guttering',
  },
  {
    key: 'rubber',
    label: 'Rapid Rubber Roofing',
    title: 'Rubber Roofing Page',
    path: '/rapid-rubber-roofing',
  },
];

// Ek case study (project) ka admin page. Projects database se aate hain, isliye ye page code mein fixed nahi.
// Teeno sections usi ek project ko badalte hain aur "caseStudies" mein save hote hain.
export function caseStudyPage(project) {
  const section = (key, icon, title, fields, description) => ({
    key: `${key}-${project._id}`,
    saveAs: 'caseStudies',
    icon,
    title,
    description,
    fields,
    // Poori list mein se sirf is project ki values
    select: (content) =>
      content.caseStudies.items.find((item) => item._id === project._id),
    // Sirf is section ke fields project mein badal kar poora "caseStudies" save
    merge: (content, values) => ({
      ...content.caseStudies,
      items: content.caseStudies.items.map((item) =>
        item._id === project._id
          ? {
              ...item,
              ...Object.fromEntries(
                fields.map((field) => [field.name, values[field.name]]),
              ),
            }
          : item,
      ),
    }),
  });

  return {
    title: project.title || 'New case study',
    subtitle: `monarchroofline.co.uk/${project.slug || '...'} case study page.`,
    sections: [
      section(
        'card',
        'image',
        'Home Page Card',
        [
          { name: 'title', label: 'Card title' },
          { name: 'category', label: 'Category', placeholder: 'House re-roof' },
          { name: 'description', label: 'Card text', type: 'textarea' },
          { name: 'image', label: 'Card & banner photo', type: 'image' },
          { name: 'alt', label: 'Photo description', full: true },
        ],
        'Home page ke Case Studies card mein, aur yahi photo page ke banner mein.',
      ),
      section('content', 'pages', 'Page Content', [
        {
          name: 'slug',
          label: 'Page URL',
          placeholder: 'bolton-abbey',
          hint: 'monarchroofline.co.uk/ ke baad wala hissa',
        },
        {
          name: 'heading',
          label: 'Page heading',
          placeholder: 'Duke of Devonshire Estate at Bolton Abbey',
        },
        { name: 'problem', label: 'The Problem', type: 'textarea' },
        { name: 'solution', label: 'The Monarch Solution', type: 'textarea' },
        { name: 'story', label: 'Full story', type: 'textarea', hint: paragraphHint },
      ]),
      section('gallery', 'image', 'Construction Gallery', [
        {
          name: 'gallery',
          label: 'Photos',
          type: 'items',
          fields: [
            { name: 'image', label: 'Photo', type: 'image' },
            { name: 'alt', label: 'Photo description' },
          ],
        },
      ]),
    ],
  };
}

// Har service page ke 3 sections: banner, content sections aur reviews
function servicePageSections(page) {
  return [
    {
      key: `${page.key}Hero`,
      page: page.key,
      group: page.title,
      icon: 'image',
      title: 'Banner',
      description: `${page.path} page ka sabse upar wala hissa.`,
      fields: [
        { name: 'title', label: 'Heading', hint: headingHint },
        { name: 'subtitle', label: 'Sub heading (optional)' },
        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
          hint: paragraphHint,
        },
        { name: 'image', label: 'Background image', type: 'image' },
      ],
    },
    {
      key: `${page.key}Content`,
      page: page.key,
      group: page.title,
      icon: 'pages',
      title: 'Content Sections',
      description:
        'Har section mein "Get a Quote" button khud lagta hai. Photo na ho to sirf text dikhega.',
      fields: [
        {
          name: 'items',
          label: 'Sections',
          type: 'items',
          fields: [
            { name: 'title', label: 'Heading' },
            { name: 'subtitle', label: 'Sub heading (optional)' },
            {
              name: 'description',
              label: 'Text',
              type: 'textarea',
              hint: paragraphHint,
            },
            { name: 'image', label: 'Photo (optional)', type: 'image' },
            { name: 'alt', label: 'Photo description' },
          ],
        },
      ],
    },
    {
      key: `${page.key}Testimonials`,
      page: page.key,
      group: page.title,
      icon: 'quote',
      title: 'Customer Reviews',
      description: 'Koi review na ho to ye section page par nahi dikhega.',
      fields: [
        { name: 'title', label: 'Heading', hint: headingHint, full: true },
        {
          name: 'items',
          label: 'Reviews',
          type: 'items',
          fields: [
            { name: 'quote', label: 'Review', type: 'textarea' },
            {
              name: 'name',
              label: 'Name & town',
              placeholder: 'Mr. Page, Bradford',
            },
          ],
        },
      ],
    },
  ];
}

export const sections = [
  {
    key: 'settings',
    group: 'General',
    icon: 'phone',
    title: 'Contact Details',
    description: 'Header, footer aur poori website par dikhte hain.',
    fields: [
      { name: 'phone', label: 'Phone number', placeholder: '0113 531 7516' },
      { name: 'address', label: 'Address' },
      { name: 'website', label: 'Main website URL', full: true },
    ],
  },
  {
    key: 'hero',
    group: 'Top of page',
    icon: 'home',
    title: 'Hero Banner',
    description: 'Website kholte hi sabse upar dikhne wala hissa.',
    fields: [
      { name: 'badge', label: 'Badge', placeholder: 'Since 1979' },
      { name: 'tagline', label: 'Tagline' },
      { name: 'title', label: 'Heading', hint: headingHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'image', label: 'Background image', type: 'image' },
      {
        name: 'highlights',
        label: 'Scrolling highlights',
        type: 'items',
        fields: [
          { name: 'title', label: 'Title' },
          { name: 'detail', label: 'Detail' },
        ],
      },
    ],
  },
  {
    key: 'about',
    group: 'Top of page',
    icon: 'person',
    title: 'About Us',
    fields: [
      { name: 'title', label: 'Heading', hint: headingHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'benefits', label: 'Benefits (tick list)', type: 'list' },
      { name: 'years', label: 'Experience number', placeholder: '40+' },
      { name: 'yearsText', label: 'Experience text' },
      { name: 'image', label: 'Big image', type: 'image' },
      { name: 'detailImage', label: 'Small image', type: 'image' },
    ],
  },
  {
    key: 'quote',
    group: 'Top of page',
    icon: 'quote',
    title: 'Director Quote',
    description: 'Home aur saare service pages par dikhta hai.',
    fields: [
      { name: 'quote', label: 'Quote', type: 'textarea', hint: headingHint },
      { name: 'name', label: 'Name' },
      { name: 'role', label: 'Job title' },
      { name: 'image', label: 'Image', type: 'image' },
    ],
  },
  {
    key: 'recentWork',
    group: 'Top of page',
    icon: 'image',
    title: 'Recent Work Photos',
    description: 'Pehli photo badi dikhti hai, baaki chhoti.',
    fields: [
      {
        name: 'photos',
        label: 'Photos',
        type: 'items',
        fields: [
          { name: 'image', label: 'Photo', type: 'image' },
          {
            name: 'alt',
            label: 'Photo description',
            hint: 'Google aur screen reader ke liye',
            full: true,
          },
        ],
      },
    ],
  },
  {
    key: 'services',
    group: 'Services',
    icon: 'heading',
    title: 'Services Heading',
    fields: [
      { name: 'title', label: 'Heading', hint: headingHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    key: 'gutterService',
    group: 'Services',
    icon: 'gutter',
    title: 'Guttering',
    fields: [
      { name: 'label', label: 'Small label' },
      { name: 'title', label: 'Title' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'features', label: 'Features (tick list)', type: 'list' },
      { name: 'image', label: 'Image', type: 'image' },
      { name: 'link', label: '"Find Out More" link', full: true },
    ],
  },
  {
    key: 'roofService',
    group: 'Services',
    icon: 'roof',
    title: 'Roofing',
    fields: [
      { name: 'label', label: 'Small label' },
      { name: 'title', label: 'Title' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'features', label: 'Features (tick list)', type: 'list' },
      { name: 'image', label: 'Image', type: 'image' },
      { name: 'link', label: '"Find Out More" link', full: true },
    ],
  },
  {
    key: 'otherServices',
    group: 'Services',
    icon: 'grid',
    title: 'Other Services',
    fields: [
      {
        name: 'items',
        label: 'Services',
        type: 'items',
        fields: [
          { name: 'label', label: 'Small label' },
          { name: 'title', label: 'Title' },
          { name: 'description', label: 'Description', type: 'textarea' },
          { name: 'image', label: 'Image', type: 'image' },
          { name: 'alt', label: 'Image description' },
          { name: 'link', label: '"Find Out More" link' },
        ],
      },
    ],
  },
  {
    key: 'caseStudies',
    page: 'caseStudies',
    group: 'Case Studies',
    icon: 'folder',
    title: 'Case Studies',
    description:
      'Yahan projects add, delete aur upar-neeche karein (yahi "Previous / Next" ka order hai). Har project ki poori detail sidebar mein uske naam par click karke.',
    fields: [
      { name: 'title', label: 'Heading', hint: headingHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      {
        name: 'items',
        label: 'Projects',
        type: 'items',
        fields: [
          { name: 'title', label: 'Title' },
          { name: 'category', label: 'Category', placeholder: 'House re-roof' },
          {
            name: 'slug',
            label: 'Page URL',
            placeholder: 'bolton-abbey',
            hint: 'monarchroofline.co.uk/ ke baad',
          },
        ],
      },
    ],
  },
  {
    key: 'areas',
    group: 'Bottom of page',
    icon: 'pin',
    cover: '/assets/west-yorkshire-map.webp',
    title: 'Service Areas',
    description: 'Map aur areas ke naam design ka hissa hain, sirf text yahan se badlega.',
    fields: [
      { name: 'title', label: 'Heading', hint: headingHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    key: 'contact',
    group: 'Bottom of page',
    icon: 'mail',
    title: 'Contact Banner',
    description: 'Home aur saare service pages par dikhta hai.',
    fields: [
      { name: 'title', label: 'Heading', hint: headingHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  ...servicePages.flatMap(servicePageSections),
];
