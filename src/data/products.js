// Real product catalog for Realm Limited Company.
// This is a static seed used for local development and as the shape Supabase
// `products` rows should match. Once Supabase is wired up, Shop.jsx and
// Product.jsx should read from the database instead — see README.

import turmericSoap from '../assets/products/turmeric-kojic-soap.jpg'
import diabecureBalm from '../assets/products/diabecure-balm.jpg'
import seoul1988 from '../assets/products/seoul1988-serum.jpg'
import pouqurGel from '../assets/products/pouqur-orange-gel.jpg'
import ycFaceWash from '../assets/products/yc-gold-caviar-wash.jpg'
import canaminSerum from '../assets/products/canamin-serum.jpg'
import skVitC from '../assets/products/sk-vitc-tumeric-shower.jpg'
import skWhitening from '../assets/products/sk-whitening-shower.jpg'
import sadoerCream from '../assets/products/sadoer-stretch-cream.jpg'
import medicubeSerum from '../assets/products/medicube-collagen-serum.jpg'
import wellnessAcne from '../assets/products/wellnessways-acne.jpg'

export const categories = ['Face', 'Body', 'Wellness']

export const products = [
  {
    id: 'turmeric-kojic-soap',
    name: 'Turmeric & Kojic Acid Soap',
    category: 'Face',
    price: 9,
    currency: 'USD',
    image: turmericSoap,
    tagline: 'Face & body bar with turmeric and kojic acid',
    description:
      'A cold-process bar built around turmeric and kojic acid, with fine exfoliating particles. Lathers gently for daily face and body use.',
    stock: 24,
  },
  {
    id: 'diabecure-balm',
    name: 'Diabecure Foot Nerve & Muscle Balm',
    category: 'Wellness',
    price: 19,
    currency: 'USD',
    image: diabecureBalm,
    tagline: 'Tea tree, peppermint and arnica foot balm',
    description:
      'A balm made with tea tree oil, peppermint oil, arnica oil, cayenne pepper extract, shea butter, coconut oil and turmeric extract. Do not apply to broken or open skin.',
    stock: 18,
  },
  {
    id: 'seoul1988-serum',
    name: 'Seoul 1988 Retinal Liposome Serum',
    category: 'Face',
    price: 36,
    currency: 'USD',
    image: seoul1988,
    tagline: '2% retinal liposome with black ginseng, 30ml',
    description:
      'A retinal liposome serum at 2% concentration, formulated with black ginseng. 30ml / 1.01 fl oz.',
    stock: 12,
  },
  {
    id: 'pouqur-orange-gel',
    name: 'Pouqur Orange Enzyme Exfoliating Gel',
    category: 'Face',
    price: 14,
    currency: 'USD',
    image: pouqurGel,
    tagline: 'High-activity, mild exfoliation, LF16–35',
    description:
      'An enzyme exfoliating and brightening gel built around orange extract, formulated for mild, high-activity exfoliation.',
    stock: 30,
  },
  {
    id: 'yc-gold-caviar-wash',
    name: 'YC Whitening Gold Caviar Face Wash',
    category: 'Face',
    price: 12,
    currency: 'USD',
    image: ycFaceWash,
    tagline: 'Rejuvenating treatment, 100g',
    description:
      'A gold caviar–textured face wash formulated as a rejuvenating, moisture treatment. Net weight 100g.',
    stock: 40,
  },
  {
    id: 'canamin-serum',
    name: 'Canamin 5-in-1 Facial Serum',
    category: 'Face',
    price: 24,
    currency: 'USD',
    image: canaminSerum,
    tagline: '10% hyaluronic acid, 30% vitamin C, 30ml',
    description:
      'A 5-in-1 facial serum combining 10% hyaluronic acid, 5% niacinamide, 30% vitamin C, 10% vitamin E and 5% collagen. 30ml / 1 fl oz.',
    stock: 20,
  },
  {
    id: 'sk-vitc-tumeric-shower',
    name: 'S&K Duchess Glow Shower Gel — Vitamin C + Turmeric',
    category: 'Body',
    price: 17,
    currency: 'USD',
    image: skVitC,
    tagline: 'Vitamin C, turmeric and collagen, SPF 30, 1000ml',
    description:
      'A 1000ml shower gel formulated with vitamin C, turmeric and collagen, SPF 30, aimed at hydration and dark-spot care.',
    stock: 16,
  },
  {
    id: 'sk-whitening-shower',
    name: 'S&K Duchess Glow Shower Gel — Passion Fruit',
    category: 'Body',
    price: 17,
    currency: 'USD',
    image: skWhitening,
    tagline: 'Glutathione, collagen and biotin, 1000ml',
    description:
      'A 1000ml shower gel with glutathione, collagen and biotin, in a passion fruit scent, formulated for hydration.',
    stock: 16,
  },
  {
    id: 'sadoer-stretch-cream',
    name: 'Sadoer Oats Amino Acid Stretch Mark Cream',
    category: 'Body',
    price: 12,
    currency: 'USD',
    image: sadoerCream,
    tagline: '98% oat extract, mild hydrating, 40g',
    description:
      'A stretch mark cream built on 98% oat extract with silk amino acids and centella asiatica, formulated to hydrate and improve skin elasticity. 40g / 1.4oz.',
    stock: 28,
  },
  {
    id: 'medicube-collagen-serum',
    name: 'Medicube Triple Collagen Serum',
    category: 'Face',
    price: 49,
    currency: 'USD',
    image: medicubeSerum,
    tagline: 'Hydrolyzed collagen + atelocollagen, 56ml',
    description:
      'A collagen serum combining hydrolyzed collagen and atelocollagen. 56ml / 1.85 fl oz.',
    stock: 10,
  },
  {
    id: 'wellnessways-acne',
    name: 'WellnessWays Acne Treatment Capsules',
    category: 'Wellness',
    price: 22,
    currency: 'USD',
    image: wellnessAcne,
    tagline: 'Niacinamide, probiotics and vitex, dietary supplement',
    description:
      'A dietary supplement formulated with niacinamide, probiotics and vitex, aimed at cystic acne, acne scars and dark spots. Not a replacement for medical treatment of persistent or severe acne.',
    stock: 22,
  },
]

export const getProduct = (id) => products.find((p) => p.id === id)
