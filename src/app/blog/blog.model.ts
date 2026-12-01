export interface FAQItem {
  question: string;
  answer: string;
}

export interface BlogSection {
  heading?: string;
  paragraphs?: string[];
  bulletPoints?: string[];
  subsections?: {
    title: string;
    description: string;
  }[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  shortDescription: string;

  image: string;
  imageAlt: string;
  imageTitle: string;

  author: string;
  authorTitle: string;
  date: string;
  readTime: string;
  category: string;
  tags: string[];
  introduction: string;
  sections: BlogSection[];
  faqs?: FAQItem[];
  conclusion?: string;
}