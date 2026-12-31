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
// "page" wale sections Home Page par nahi, apne page par dikhte hain.

const headingHint = 'The last two words appear in colour on the website';
const paragraphHint = 'Leave a blank line to start a new paragraph';

const starHint = 'Put *stars* around words to colour them: Built to *last.*';

// Button ke 2 fields: text aur link
const linkHint = '#contact = quote popup, or a page like /guttering';
const buttonFields = [
  { name: 'buttonText', label: 'Button text' },
  {
    name: 'buttonLink',
    label: 'Button link',
    placeholder: '#contact',
    hint: linkHint,
  },
];

// Ek item (case study ya service) ke page ka ek section. Item list "listKey" mein save hota hai,
// aur sirf is section ke fields badalte hain, baaki item waisa hi rehta hai.
function itemSection(
  listKey,
  itemId,
  { key, icon, title, description, fields },
) {
  return {
    key: `${key}-${itemId}`,
    saveAs: listKey,
    icon,
    title,
    description,
    fields,
    // Poori list mein se sirf is item ki values
    select: (content) =>
      content[listKey].items.find((item) => item._id === itemId),
    merge: (content, values) => ({
      ...content[listKey],
      items: content[listKey].items.map((item) =>
        item._id === itemId
          ? {
              ...item,
              ...Object.fromEntries(
                fields.map((field) => [field.name, values[field.name]]),
              ),
            }
          : item,
      ),
    }),
  };
}

// Ek case study (project) ka admin page. Projects database se aate hain, isliye ye page code mein fixed nahi.
// Teeno sections usi ek project ko badalte hain aur "caseStudies" mein save hote hain.
export function caseStudyPage(project) {
  const section = (key, icon, title, fields, description) =>
    itemSection('caseStudies', project._id, {
      key,
      icon,
      title,
      description,
      fields,
    });

  return {
    title: project.title || 'New case study',
    subtitle: `monarchroofline.co.uk/${project.slug || '...'} case study page.`,
    sections: [
      section(
        'card',
        'image',
        'Card',
        [
          { name: 'title', label: 'Short title (menu and home page)' },
          {
            name: 'homeLabel',
            label: 'Small label on the home page',
            placeholder: 'Roofing',
          },
          {
            name: 'category',
            label: 'Category on the case study pages',
            placeholder: 'House re-roof',
          },
          { name: 'image', label: 'Card & banner photo', type: 'image' },
          { name: 'alt', label: 'Photo description', full: true },
        ],
        'Shown in the Case Studies list on the home page and on the /case-studies page. The same photo is used in the page banner.',
      ),
      section('content', 'pages', 'Page Content', [
        {
          name: 'slug',
          label: 'Page URL',
          placeholder: 'bolton-abbey',
          hint: 'The part after monarchroofline.co.uk/',
        },
        {
          name: 'heading',
          label: 'Page & card heading',
          placeholder: 'Duke of Devonshire Estate, Bolton Abbey',
        },
        { name: 'problem', label: 'The Problem', type: 'textarea' },
        { name: 'solution', label: 'The Monarch Solution', type: 'textarea' },
        {
          name: 'story',
          label: 'Full story',
          type: 'textarea',
          hint: paragraphHint,
        },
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

// Ek service ka admin page. Services database se aati hain ("All Services" mein add/delete hoti hain).
// Jo hissa khaali ho wo website par nahi dikhta.
export function serviceAdminPage(service) {
  const section = (options) => itemSection('serviceList', service._id, options);

  return {
    title: service.name || 'New service',
    subtitle: `monarchroofline.co.uk/${service.slug || '...'} service page. Any section left blank is hidden on the website.`,
    sections: [
      section({
        key: 'basic',
        icon: 'grid',
        title: 'Name & Card',
        description: 'This name appears in the menu, footer and service cards.',
        fields: [
          { name: 'name', label: 'Service name' },
          {
            name: 'slug',
            label: 'Page URL',
            hint: 'The part after monarchroofline.co.uk/',
          },
          { name: 'cardText', label: 'Short card text' },
          {
            name: 'footerName',
            label: 'Footer name (optional)',
            hint: 'Leave blank to use the service name',
          },
          { name: 'cardImage', label: 'Card photo', type: 'image' },
          {
            name: 'homeText',
            label: 'Home page card text (optional)',
            hint: 'Fill this in to add a card to the home page',
            type: 'textarea',
          },
        ],
      }),
      section({
        key: 'hero',
        icon: 'image',
        title: 'Banner',
        description: 'The top section of the service page.',
        fields: [
          { name: 'heroTitle', label: 'Heading', hint: starHint, full: true },
          { name: 'heroText', label: 'Description', type: 'textarea' },
          { name: 'pills', label: 'Key points', type: 'list' },
          { name: 'heroImage', label: 'Background image', type: 'image' },
        ],
      }),
      section({
        key: 'overview',
        icon: 'pages',
        title: 'Main Content',
        description: 'Photo, text and tick list.',
        fields: [
          { name: 'overviewLabel', label: 'Small label' },
          { name: 'overviewTitle', label: 'Heading', hint: starHint },
          {
            name: 'overviewText',
            label: 'Text',
            hint: paragraphHint,
            type: 'textarea',
          },
          { name: 'listTitle', label: 'Tick list heading', full: true },
          { name: 'list', label: 'Tick list', type: 'list' },
          { name: 'overviewImage', label: 'Photo', type: 'image' },
          {
            name: 'badgeNumber',
            label: 'Photo badge number (optional)',
            placeholder: '15',
          },
          {
            name: 'badgeText',
            label: 'Photo badge text',
            placeholder: 'year guarantee',
          },
          {
            name: 'insetImage',
            label: 'Small photo (optional)',
            type: 'image',
          },
          { name: 'insetText', label: 'Small photo caption', full: true },
        ],
      }),
      section({
        key: 'sections',
        icon: 'pages',
        title: 'Extra Sections (optional)',
        description:
          'More sections below the main content, each with text, a photo and a tick list.',
        fields: [
          {
            name: 'sections',
            label: 'Sections',
            type: 'items',
            fields: [
              { name: 'subtitle', label: 'Small label' },
              { name: 'title', label: 'Heading', hint: starHint },
              {
                name: 'description',
                label: 'Text',
                hint: paragraphHint,
                type: 'textarea',
              },
              { name: 'features', label: 'Tick list (optional)', type: 'list' },
              { name: 'image', label: 'Photo (optional)', type: 'image' },
              { name: 'alt', label: 'Photo description' },
            ],
          },
        ],
      }),
      section({
        key: 'cards',
        icon: 'grid',
        title: 'Info Cards (optional)',
        description: 'Short text cards, such as "Why maintain".',
        fields: [
          { name: 'cardsLabel', label: 'Small label' },
          { name: 'cardsTitle', label: 'Heading', hint: starHint },
          { name: 'cardsText', label: 'Description', type: 'textarea' },
          {
            name: 'cards',
            label: 'Cards',
            type: 'items',
            fields: [
              { name: 'title', label: 'Title' },
              { name: 'text', label: 'Text', type: 'textarea' },
            ],
          },
        ],
      }),
      section({
        key: 'steps',
        icon: 'arrow',
        title: 'Steps (optional)',
        description:
          'Section with a blue background: figures, steps and photos.',
        fields: [
          { name: 'stepsLabel', label: 'Small label' },
          { name: 'stepsTitle', label: 'Heading', hint: starHint },
          {
            name: 'stats',
            label: 'Figures',
            type: 'items',
            fields: [
              { name: 'number', label: 'Number', placeholder: '~20' },
              { name: 'unit', label: 'Unit (optional)', placeholder: 'min' },
              { name: 'text', label: 'Text' },
            ],
          },
          {
            name: 'steps',
            label: 'Steps',
            type: 'items',
            fields: [
              { name: 'title', label: 'Title' },
              { name: 'text', label: 'Text', type: 'textarea' },
            ],
          },
          {
            name: 'stepPhotos',
            label: 'Photos',
            type: 'items',
            fields: [
              { name: 'image', label: 'Photo', type: 'image' },
              { name: 'caption', label: 'Caption' },
              { name: 'alt', label: 'Photo description' },
            ],
          },
        ],
      }),
      section({
        key: 'colours',
        icon: 'image',
        title: 'Colours & Profiles (optional)',
        description: 'Colours and shapes, as on the Guttering page.',
        fields: [
          { name: 'coloursLabel', label: 'Small label' },
          { name: 'coloursTitle', label: 'Heading', hint: starHint },
          { name: 'coloursText', label: 'Description', type: 'textarea' },
          {
            name: 'colours',
            label: 'Colours',
            type: 'items',
            fields: [
              { name: 'name', label: 'Name', placeholder: 'Black' },
              {
                name: 'colour',
                label: 'Colour code',
                placeholder: '#1d1d1f',
                hint: 'Leave blank for a rainbow swatch',
              },
            ],
          },
          {
            name: 'profiles',
            label: 'Profiles',
            type: 'items',
            fields: [
              { name: 'title', label: 'Title' },
              { name: 'text', label: 'Text', type: 'textarea' },
              { name: 'image', label: 'Photo', type: 'image' },
            ],
          },
        ],
      }),
      section({
        key: 'compare',
        icon: 'heading',
        title: 'Comparison Table (optional)',
        description:
          'Compare two options, such as "GRP or rubber?". To add a link: [text](/page)',
        fields: [
          { name: 'compareLabel', label: 'Small label' },
          { name: 'compareTitle', label: 'Heading', hint: starHint },
          { name: 'compareText', label: 'Description', type: 'textarea' },
          { name: 'compareLeft', label: 'First column heading' },
          { name: 'compareRight', label: 'Second column heading' },
          {
            name: 'compareRows',
            label: 'Rows',
            type: 'items',
            fields: [
              { name: 'label', label: 'Row heading', placeholder: 'Material' },
              { name: 'left', label: 'First column' },
              { name: 'right', label: 'Second column' },
            ],
          },
        ],
      }),
      section({
        key: 'note',
        icon: 'alert',
        title: 'Note (optional)',
        description: 'A short highlighted note.',
        fields: [
          { name: 'noteTitle', label: 'Bold text', full: true },
          {
            name: 'noteText',
            label: 'Text',
            hint: 'To add a link: [text](/page)',
            type: 'textarea',
          },
        ],
      }),
      section({
        key: 'reviews',
        icon: 'quote',
        title: 'Customer Reviews (optional)',
        description: 'This section is hidden if there are no reviews.',
        fields: [
          {
            name: 'reviewsTitle',
            label: 'Heading',
            hint: starHint,
            full: true,
          },
          {
            name: 'reviews',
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
      }),
      section({
        key: 'seo',
        icon: 'external',
        title: 'Google (SEO)',
        description:
          'If left blank, the service name and banner text are used.',
        fields: [
          { name: 'seoTitle', label: 'Page title', full: true },
          {
            name: 'seoDescription',
            label: 'Page description',
            hint: 'Around 150–160 characters',
            type: 'textarea',
          },
        ],
      }),
    ],
  };
}

// Services list + /services page
const servicesPageSections = [
  {
    key: 'serviceList',
    page: 'serviceList',
    group: 'Services',
    icon: 'grid',
    title: 'Services',
    description:
      'Add, delete and reorder services here. The menu and the /services page follow this order. After saving a new service, click its name in the sidebar to fill in its page.',
    fields: [
      {
        name: 'items',
        label: 'Services',
        type: 'items',
        fields: [
          {
            name: 'name',
            label: 'Service name',
            placeholder: 'Chimney repairs',
          },
          {
            name: 'slug',
            label: 'Page URL',
            placeholder: 'chimney-repairs',
            hint: 'Leave blank to create it from the name',
          },
          { name: 'cardText', label: 'Short card text' },
          { name: 'cardImage', label: 'Card photo', type: 'image' },
        ],
      },
    ],
  },
  {
    key: 'servicesPageHero',
    page: 'serviceList',
    group: 'Services',
    icon: 'image',
    title: 'Services Page: Banner',
    description: 'The top section of the /services page.',
    fields: [
      {
        name: 'title',
        label: 'Heading',
        hint: 'Line breaks also appear on the website',
        type: 'textarea',
      },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'pills', label: 'Key points', type: 'list' },
      { name: 'image', label: 'Background image (optional)', type: 'image' },
    ],
  },
  {
    key: 'servicesPageIntro',
    page: 'serviceList',
    group: 'Services',
    icon: 'heading',
    title: 'Services Page: Intro',
    description:
      'Text above the cards. If the number of services changes, update the heading too.',
    fields: [
      { name: 'label', label: 'Small label' },
      { name: 'title', label: 'Heading', hint: starHint },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    key: 'servicesPageSeo',
    page: 'serviceList',
    group: 'Services',
    icon: 'external',
    title: 'Services Page: Google (SEO)',
    description: 'Text shown in Google search results and the browser tab.',
    fields: [
      { name: 'title', label: 'Page title', full: true },
      {
        name: 'description',
        label: 'Page description',
        hint: 'Around 150–160 characters',
        type: 'textarea',
      },
    ],
  },
];

// Case Studies listing page (/case-studies). Sections usi order mein hain jis mein page par dikhte hain
const countHint = '{count} shows the number of case studies';
const casesPageSections = [
  {
    key: 'casesPageHero',
    page: 'caseStudies',
    group: 'Case Studies',
    icon: 'image',
    title: 'Case Studies Page: Banner',
    description: 'The top section of the /case-studies page.',
    fields: [
      { name: 'badge', label: 'Small label', full: true },
      { name: 'title', label: 'Heading', hint: starHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'buttonText', label: 'Button text' },
      {
        name: 'buttonLink',
        label: 'Button link',
        placeholder: '/contact',
        hint: '/contact = quote popup, or a page like /guttering',
      },
      { name: 'image', label: 'Background image', type: 'image' },
    ],
  },
  {
    key: 'casesPageIntro',
    page: 'caseStudies',
    group: 'Case Studies',
    icon: 'heading',
    title: 'Case Studies Page: Text Above Cards',
    description: `Text between the banner and the cards. ${starHint}`,
    fields: [
      { name: 'label', label: 'Small label' },
      { name: 'cardButtonText', label: 'Link text on every card' },
      { name: 'title', label: 'Heading', hint: countHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    key: 'caseStudies',
    page: 'caseStudies',
    group: 'Case Studies',
    icon: 'folder',
    title: 'Case Studies',
    description:
      'Add, delete and reorder the cards here. The menu, the home page list and the "Previous / Next" links follow this order. After saving a new case study, click its name in the sidebar to add its story and gallery.',
    fields: [
      {
        name: 'items',
        label: 'Projects',
        type: 'items',
        fields: [
          {
            name: 'title',
            label: 'Short title (menu and home page)',
            placeholder: 'Halifax House',
          },
          {
            name: 'heading',
            label: 'Card heading',
            placeholder: 'Halifax House Re-Roof',
            hint: 'Also the heading of its own page',
          },
          {
            name: 'category',
            label: 'Small label on the card',
            placeholder: 'Re-roof · Halifax',
          },
          { name: 'image', label: 'Card photo', type: 'image' },
          { name: 'alt', label: 'Photo description' },
          {
            name: 'slug',
            label: 'Page URL',
            placeholder: 'bolton-abbey',
            hint: 'Leave blank to create it from the title',
          },
        ],
      },
    ],
  },
  {
    key: 'casesPageSeo',
    page: 'caseStudies',
    group: 'Case Studies',
    icon: 'external',
    title: 'Case Studies Page: Google (SEO)',
    description: 'Text shown in Google search results and the browser tab.',
    fields: [
      { name: 'title', label: 'Page title', full: true },
      {
        name: 'description',
        label: 'Page description',
        hint: 'Around 150–160 characters',
        type: 'textarea',
      },
    ],
  },
];

// Service Areas page (/service-areas)
const serviceAreasSections = [
  {
    key: 'areasHero',
    page: 'serviceAreas',
    group: 'Service Areas Page',
    icon: 'image',
    title: 'Banner',
    description: 'The top section of the /service-areas page.',
    fields: [
      { name: 'title', label: 'Heading', hint: headingHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'image', label: 'Background image', type: 'image' },
    ],
  },
  {
    key: 'areasContent',
    page: 'serviceAreas',
    group: 'Service Areas Page',
    icon: 'pin',
    title: 'Areas',
    description:
      'Add, delete and reorder areas. The area lists in the footer, FAQs and contact page also come from here.',
    fields: [
      { name: 'label', label: 'Small label', placeholder: 'Where we work' },
      {
        name: 'title',
        label: 'Heading',
        hint: 'Update this if the number of areas changes',
      },
      {
        name: 'items',
        label: 'Areas',
        type: 'items',
        fields: [
          { name: 'name', label: 'Area name', placeholder: 'Leeds' },
          { name: 'image', label: 'Photo', type: 'image' },
          { name: 'alt', label: 'Photo description' },
          {
            name: 'link',
            label: 'Card link',
            placeholder: '/contact',
            hint: 'Leave blank for /contact',
          },
          {
            name: 'credit',
            label: 'Photo credit (optional)',
            placeholder: 'Tim Green (CC BY 2.0)',
            hint: 'Clear this if you use your own photo',
          },
          { name: 'creditLink', label: 'Photo credit link (optional)' },
        ],
      },
    ],
  },
  {
    key: 'areasSeo',
    page: 'serviceAreas',
    group: 'Service Areas Page',
    icon: 'external',
    title: 'Google (SEO)',
    description: 'Text shown in Google search results and the browser tab.',
    fields: [
      { name: 'title', label: 'Page title', full: true },
      {
        name: 'description',
        label: 'Page description',
        type: 'textarea',
        hint: 'Around 150–160 characters',
      },
    ],
  },
];

// About page (/about). Home page ka "About Us" section alag hai (neeche "about")
const aboutPageSections = [
  {
    key: 'aboutPageHero',
    page: 'aboutPage',
    group: 'About Page',
    icon: 'image',
    title: 'Banner',
    description: 'The top section of the /about page.',
    fields: [
      { name: 'badge', label: 'Small label' },
      { name: 'title', label: 'Heading', hint: headingHint },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'image', label: 'Background image', type: 'image' },
    ],
  },
  {
    key: 'aboutPageContent',
    page: 'aboutPage',
    group: 'About Page',
    icon: 'pages',
    title: 'Content Sections',
    description:
      'Add, delete and reorder sections. Photos alternate between left and right automatically.',
    fields: [
      {
        name: 'items',
        label: 'Sections',
        type: 'items',
        fields: [
          { name: 'label', label: 'Small label', placeholder: 'Our story' },
          { name: 'title', label: 'Heading', hint: headingHint },
          {
            name: 'description',
            label: 'Text',
            type: 'textarea',
            hint: paragraphHint,
          },
          { name: 'features', label: 'Tick list (optional)', type: 'list' },
          { name: 'image', label: 'Photo (optional)', type: 'image' },
          {
            name: 'badgeNumber',
            label: 'Photo badge number (optional)',
            placeholder: '1979',
          },
          {
            name: 'badgeText',
            label: 'Photo badge text',
            placeholder: 'roofing since',
          },
          {
            name: 'buttonText',
            label: 'Button text',
            hint: 'Leave blank to hide the button',
          },
          {
            name: 'buttonLink',
            label: 'Button link',
            placeholder: '/guttering',
            hint: 'Leave blank or /contact = quote popup',
          },
        ],
      },
    ],
  },
  {
    key: 'aboutPageSeo',
    page: 'aboutPage',
    group: 'About Page',
    icon: 'external',
    title: 'Google (SEO)',
    description: 'Text shown in Google search results and the browser tab.',
    fields: [
      { name: 'title', label: 'Page title', full: true },
      {
        name: 'description',
        label: 'Page description',
        type: 'textarea',
        hint: 'Around 150–160 characters',
      },
    ],
  },
];

// FAQ page (/faq). Home page ke 5 FAQ design ka hissa hain, wo yahan se nahi badalte
const faqPageSections = [
  {
    key: 'faqPageHero',
    page: 'faqPage',
    group: 'FAQ Page',
    icon: 'image',
    title: 'Banner',
    description: 'The top section of the /faq page.',
    fields: [
      { name: 'badge', label: 'Small label' },
      { name: 'title', label: 'Heading' },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        hint: '{phone} inserts the phone number from Settings',
      },
      { name: 'image', label: 'Background image', type: 'image' },
    ],
  },
  {
    key: 'faqPageContent',
    page: 'faqPage',
    group: 'FAQ Page',
    icon: 'quote',
    title: 'Questions',
    description:
      'In answers, {phone} inserts the phone number and {areas} inserts the list of service areas. To add a link: [contact page](/contact). To move a question, click its number.',
    fields: [
      { name: 'title', label: 'Heading', full: true },
      {
        name: 'items',
        label: 'Questions',
        type: 'items',
        wide: true, // lambe sawaal: 3 ki jagah 2 column
        fields: [
          { name: 'question', label: 'Question' },
          { name: 'answer', label: 'Answer', type: 'textarea' },
        ],
      },
    ],
  },
  {
    key: 'faqPageCta',
    page: 'faqPage',
    group: 'FAQ Page',
    icon: 'mail',
    title: 'Contact Box',
    description: 'The box below the questions.',
    fields: [
      { name: 'title', label: 'Heading', full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      {
        name: 'buttonText',
        label: 'Button text',
        hint: 'Leave blank to hide the button',
      },
      {
        name: 'buttonLink',
        label: 'Button link',
        placeholder: '/contact',
        hint: 'Leave blank or /contact = quote popup',
      },
    ],
  },
  {
    key: 'faqPageSeo',
    page: 'faqPage',
    group: 'FAQ Page',
    icon: 'external',
    title: 'Google (SEO)',
    description: 'Text shown in Google search results and the browser tab.',
    fields: [
      { name: 'title', label: 'Page title', full: true },
      {
        name: 'description',
        label: 'Page description',
        type: 'textarea',
        hint: 'Around 150–160 characters',
      },
    ],
  },
];

// Contact page (/contact). Phone, email, WhatsApp aur address Settings se aate hain
const contactPageSections = [
  {
    key: 'contactPageHero',
    page: 'contactPage',
    group: 'Contact Page',
    icon: 'image',
    title: 'Banner',
    description: 'The top section of the /contact page.',
    fields: [
      { name: 'badge', label: 'Small label' },
      { name: 'title', label: 'Heading', hint: headingHint },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'image', label: 'Background image', type: 'image' },
    ],
  },
  {
    key: 'contactPageDetails',
    page: 'contactPage',
    group: 'Contact Page',
    icon: 'phone',
    title: 'Contact Cards',
    description:
      'Text for the contact cards. Change the phone number, WhatsApp number and email address in Settings. If one is blank there, its card is hidden.',
    fields: [
      { name: 'label', label: 'Small label' },
      { name: 'title', label: 'Heading', hint: headingHint },
      { name: 'phoneLabel', label: 'Phone card: label' },
      { name: 'phoneNote', label: 'Phone card: small text' },
      { name: 'whatsappLabel', label: 'WhatsApp card: label' },
      { name: 'whatsappTitle', label: 'WhatsApp card: title' },
      { name: 'whatsappNote', label: 'WhatsApp card: small text', full: true },
      { name: 'emailLabel', label: 'Email card: label' },
      { name: 'emailNote', label: 'Email card: small text' },
      { name: 'companyName', label: 'Company name (bold)' },
      { name: 'companyText', label: 'Text after the company name' },
    ],
  },
  {
    key: 'contactPageForm',
    page: 'contactPage',
    group: 'Contact Page',
    icon: 'mail',
    title: 'Quote Form',
    description:
      'Form text and the Service dropdown, used on the contact page and in the quote popup. The option a customer chooses is shown in Enquiries.',
    fields: [
      { name: 'title', label: 'Form heading' },
      { name: 'buttonText', label: 'Button text' },
      { name: 'services', label: 'Service dropdown options', type: 'list' },
      { name: 'note', label: 'Text below the button', full: true },
      { name: 'successTitle', label: 'After sending: heading' },
      { name: 'successText', label: 'After sending: message' },
    ],
  },
  {
    key: 'contactPageMap',
    page: 'contactPage',
    group: 'Contact Page',
    icon: 'pin',
    title: 'Map',
    description:
      'The list of towns below the map comes from the Service Areas page.',
    fields: [
      { name: 'label', label: 'Small label' },
      { name: 'title', label: 'Heading', hint: headingHint },
      { name: 'description', label: 'Description', type: 'textarea' },
      {
        name: 'mapAddress',
        label: 'Map address',
        hint: 'Leave blank to use the address from Settings',
        full: true,
      },
      { name: 'cardLabel', label: 'Map card: small label' },
      { name: 'linkText', label: 'Map card: link text' },
    ],
  },
  {
    key: 'contactPageSeo',
    page: 'contactPage',
    group: 'Contact Page',
    icon: 'external',
    title: 'Google (SEO)',
    description: 'Text shown in Google search results and the browser tab.',
    fields: [
      { name: 'title', label: 'Page title', full: true },
      {
        name: 'description',
        label: 'Page description',
        type: 'textarea',
        hint: 'Around 150–160 characters. {phone} inserts the phone number',
      },
    ],
  },
];

export const sections = [
  {
    key: 'settings',
    group: 'General',
    icon: 'phone',
    title: 'Contact Details',
    description: 'Shown in the header, footer and across the website.',
    fields: [
      { name: 'phone', label: 'Phone number', placeholder: '0113 531 7516' },
      { name: 'address', label: 'Address' },
      {
        name: 'email',
        label: 'Email',
        placeholder: 'info@monarchroofline.co.uk',
      },
      {
        name: 'whatsapp',
        label: 'WhatsApp number',
        placeholder: '07123 456789',
        hint: 'Leave blank to hide the WhatsApp button',
      },
      { name: 'website', label: 'Main website URL', full: true },
    ],
  },
  {
    key: 'siteButtons',
    group: 'General',
    icon: 'arrow',
    title: 'Header & Mobile Buttons',
    description:
      'Shown on every page. The phone buttons use the phone number above.',
    fields: [
      { name: 'headerText', label: 'Header button' },
      { name: 'menuText', label: 'Mobile menu button' },
      { name: 'callText', label: 'Mobile bottom bar: call button' },
      { name: 'mobileText', label: 'Mobile bottom bar: quote button' },
      {
        name: 'quoteLink',
        label: 'Quote buttons link (optional)',
        placeholder: '/contact',
        hint: 'Leave blank to open the quote popup',
        full: true,
      },
    ],
  },
  // ---------- Home page: sections usi order mein hain jis mein website par dikhte hain ----------
  {
    key: 'hero',
    group: 'Top of page',
    icon: 'home',
    title: 'Hero Banner',
    description: 'The first section visitors see, with the quote form.',
    fields: [
      { name: 'tagline', label: 'Small text above the heading', full: true },
      { name: 'title', label: 'Heading (line 1)', hint: 'Put *stars* around words to colour them' },
      { name: 'badge', label: 'Heading (line 2)', placeholder: 'Since 1979', hint: 'The year also shows on the About photo' },
      { name: 'description', label: 'Description', type: 'textarea' },
      ...buttonFields,
      {
        name: 'highlights',
        label: 'Tick points',
        type: 'items',
        fields: [{ name: 'title', label: 'Text' }],
      },
      { name: 'image', label: 'Background image', type: 'image' },
      { name: 'formTitle', label: 'Quote form heading' },
      { name: 'formText', label: 'Quote form text' },
      { name: 'formButtonText', label: 'Quote form button', full: true },
    ],
  },
  {
    key: 'about',
    group: 'Top of page',
    icon: 'person',
    title: 'About Monarch',
    description: 'Text and two photos next to each other.',
    fields: [
      { name: 'title', label: 'Heading', hint: starHint, full: true },
      { name: 'description', label: 'First paragraph', type: 'textarea' },
      { name: 'benefits', label: 'Second paragraph (one sentence per line, without the full stop)', type: 'list' },
      { name: 'image', label: 'Big photo', type: 'image' },
      { name: 'detailImage', label: 'Small photo', type: 'image' },
      { name: 'photoText', label: 'Text on the photo', type: 'textarea' },
    ],
  },
  {
    key: 'quote',
    group: 'Top of page',
    icon: 'quote',
    title: 'Director Quote',
    description: 'Shown under the About text.',
    fields: [
      { name: 'quote', label: 'Quote', type: 'textarea' },
      { name: 'name', label: 'Name' },
      { name: 'role', label: 'Job title' },
    ],
  },
  {
    key: 'homeStats',
    group: 'Top of page',
    icon: 'up',
    title: 'Numbers',
    description: 'The row of numbers under About Monarch.',
    fields: [
      {
        name: 'items',
        label: 'Numbers',
        type: 'items',
        fields: [
          {
            name: 'number',
            label: 'Number',
            placeholder: '15yr',
            hint: '{areas} = number of service areas',
          },
          { name: 'text', label: 'Text' },
        ],
      },
    ],
  },
  {
    key: 'services',
    group: 'Services',
    icon: 'heading',
    title: 'Services Heading',
    description: 'Heading above the service cards.',
    fields: [
      { name: 'title', label: 'Heading', hint: starHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    key: 'gutterService',
    group: 'Services',
    icon: 'gutter',
    title: 'Service Card 1',
    description: 'The first service card.',
    fields: [
      { name: 'title', label: 'Title' },
      { name: 'label', label: 'Label on the photo' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'features', label: 'Tags', type: 'list' },
      { name: 'image', label: 'Photo', type: 'image' },
      ...buttonFields,
    ],
  },
  {
    key: 'roofService',
    group: 'Services',
    icon: 'roof',
    title: 'Service Card 2',
    description: 'The second service card.',
    fields: [
      { name: 'title', label: 'Title' },
      { name: 'label', label: 'Label on the photo' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'features', label: 'Tags', type: 'list' },
      { name: 'image', label: 'Photo', type: 'image' },
      ...buttonFields,
    ],
  },
  {
    key: 'otherServices',
    group: 'Services',
    icon: 'grid',
    title: 'More Service Cards',
    description: 'The rest of the service cards, in this order.',
    fields: [
      {
        name: 'items',
        label: 'Service cards',
        type: 'items',
        fields: [
          { name: 'title', label: 'Title' },
          { name: 'label', label: 'Label on the photo' },
          { name: 'description', label: 'Description', type: 'textarea' },
          { name: 'features', label: 'Tags', type: 'list' },
          { name: 'image', label: 'Photo', type: 'image' },
          ...buttonFields,
        ],
      },
    ],
  },
  {
    key: 'homeBuild',
    group: 'Middle of page',
    icon: 'roof',
    title: 'How We Build',
    description: 'The house animation and its five steps.',
    fields: [
      { name: 'title', label: 'Heading', hint: starHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      {
        name: 'image',
        label: 'Animation (SVG or image)',
        type: 'image',
        builtIn: '/house-animation.svg',
        hint: 'Best size 800 × 540',
      },
      { name: 'step1Title', label: 'Step 1 title', full: true },
      { name: 'step1Text', label: 'Step 1 text', type: 'textarea' },
      { name: 'step2Title', label: 'Step 2 title', full: true },
      { name: 'step2Text', label: 'Step 2 text', type: 'textarea' },
      { name: 'step3Title', label: 'Step 3 title', full: true },
      { name: 'step3Text', label: 'Step 3 text', type: 'textarea' },
      { name: 'step4Title', label: 'Step 4 title', full: true },
      { name: 'step4Text', label: 'Step 4 text', type: 'textarea' },
      { name: 'step5Title', label: 'Step 5 title', full: true },
      { name: 'step5Text', label: 'Step 5 text', type: 'textarea' },
    ],
  },
  {
    key: 'contact',
    group: 'Middle of page',
    icon: 'mail',
    title: 'Photo Banner',
    description: 'The banner with the free estimate and phone buttons.',
    fields: [
      { name: 'title', label: 'Heading', hint: starHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      ...buttonFields,
    ],
  },
  {
    key: 'homeWhy',
    group: 'Middle of page',
    icon: 'check',
    title: 'Why Monarch',
    description: 'The five tiles.',
    fields: [
      { name: 'title', label: 'Heading', hint: starHint, full: true },
      { name: 'tile1Title', label: 'Tile 1 title', full: true },
      { name: 'tile1Text', label: 'Tile 1 text', type: 'textarea' },
      { name: 'tile1Image', label: 'Tile 1 photo', type: 'image' },
      { name: 'tile2Number', label: 'Tile 2 number' },
      { name: 'tile2Title', label: 'Tile 2 title' },
      { name: 'tile2Text', label: 'Tile 2 text', type: 'textarea' },
      { name: 'tile3Title', label: 'Tile 3 title', full: true },
      { name: 'tile3Text', label: 'Tile 3 text', type: 'textarea' },
      { name: 'tile3Image', label: 'Tile 3 photo', type: 'image' },
      { name: 'tile4Number', label: 'Tile 4 number' },
      { name: 'tile4Title', label: 'Tile 4 title' },
      { name: 'tile4Text', label: 'Tile 4 text', type: 'textarea' },
      { name: 'tile5Title', label: 'Tile 5 title', full: true },
      { name: 'tile5Text', label: 'Tile 5 text', type: 'textarea' },
      { name: 'tile5Image', label: 'Tile 5 photo', type: 'image' },
    ],
  },
  {
    key: 'recentWork',
    group: 'Middle of page',
    icon: 'image',
    title: 'Our Work Gallery',
    description: 'The photos that slide sideways, in this order.',
    fields: [
      { name: 'title', label: 'Heading', hint: starHint, full: true },
      {
        name: 'photos',
        label: 'Photos',
        type: 'items',
        fields: [
          { name: 'image', label: 'Photo', type: 'image' },
          { name: 'label', label: 'Small label', placeholder: 'Roofing' },
          { name: 'alt', label: 'Title' },
          {
            name: 'link',
            label: 'Opens page',
            placeholder: '/case-studies',
          },
        ],
      },
      { name: 'buttonText', label: 'Last card: button text' },
      {
        name: 'buttonLink',
        label: 'Last card: button link',
        placeholder: '#contact',
        hint: linkHint,
      },
    ],
  },
  {
    // Projects "All Case Studies" page par hain, yahan sirf home page ki heading
    key: 'homeCaseStudies',
    saveAs: 'caseStudies',
    group: 'Bottom of page',
    icon: 'folder',
    title: 'Case Studies Heading',
    description:
      'To add, remove or edit the projects in this list, go to Case Studies in the sidebar.',
    fields: [
      { name: 'title', label: 'Heading', hint: starHint, full: true },
    ],
    select: (content) => ({ title: content.caseStudies.title }),
    merge: (content, values) => ({
      ...content.caseStudies,
      title: values.title,
    }),
  },
  {
    key: 'gutteringTestimonials',
    group: 'Bottom of page',
    icon: 'quote',
    title: 'Customer Reviews',
    description:
      'Reviews shown on the home page. Reviews for a service are edited on that service.',
    fields: [
      { name: 'title', label: 'Heading', hint: starHint, full: true },
      { name: 'description', label: 'Description', type: 'textarea' },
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
  {
    key: 'homeFaq',
    group: 'Bottom of page',
    icon: 'quote',
    title: 'FAQ',
    description: 'Questions on the home page. The /faq page has its own questions.',
    fields: [
      { name: 'title', label: 'Heading', hint: starHint, full: true },
      { name: 'description', label: 'Text under the heading', hint: '{phone} shows your phone number', full: true },
      {
        name: 'items',
        label: 'Questions',
        type: 'items',
        wide: true,
        fields: [
          { name: 'question', label: 'Question' },
          {
            name: 'answer',
            label: 'Answer',
            type: 'textarea',
            hint: '{areas} lists your service areas',
          },
        ],
      },
    ],
  },
  ...casesPageSections,
  ...servicesPageSections,
  ...serviceAreasSections,
  ...aboutPageSections,
  ...faqPageSections,
  ...contactPageSections,
];
