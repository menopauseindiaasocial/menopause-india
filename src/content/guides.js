// Downloadable PDF guides (Learn page → Resource Library). Files live in public/guides/.
// `credit` names the podcast episode a guide is based on, using the wording printed in the PDF itself.
export const guides = [
  {
    slug: 'menopause-101-starter-guide',
    title: 'Menopause 101: Starter Guide',
    description: 'A simple guide for Indian women. Understand the changes, know your options and feel more prepared.',
    file: '/guides/menopause-101-starter-guide.pdf',
  },
  {
    slug: 'skin-and-hair-after-40',
    title: 'Skin & Hair After 40',
    description: 'A simple guide to looking after your skin and hair, with questions to take to your doctor.',
    file: '/guides/skin-and-hair-after-40.pdf',
    credit: { episode: 'skincare-guide-women-over-40', text: 'Linked to our episode with Dr. Jaishree Sharad' },
  },
  {
    slug: 'hair-care-pyramid',
    title: 'The Hair Care Pyramid',
    description: 'A take-home guide for women 40+. Build a stronger hair routine from the foundations, not another bottle.',
    file: '/guides/hair-care-pyramid.pdf',
    credit: { episode: 'skincare-guide-women-over-40', text: 'Adapted from Dr. Jaishree Sharad’s conversation with Menopause India' },
  },
]

export const getGuide = (slug) => guides.find((g) => g.slug === slug)
