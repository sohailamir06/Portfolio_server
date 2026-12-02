import mongoose from 'mongoose';
import { imageFields, seoFields, SLUG_RE } from './shared.js';

export const PROJECT_STAGES = ['', 'completed', 'in-progress', 'maintained', 'archived'];

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, match: SLUG_RE },
    summary: { type: String, default: '', maxlength: 500 },
    content: { type: String, default: '' },
    featuredImage: { type: imageFields, default: () => ({}) },
    gallery: { type: [imageFields], default: [] },
    technologies: { type: [String], default: [] },
    category: { type: String, default: '', trim: true, maxlength: 60 },
    role: { type: String, default: '', trim: true, maxlength: 120 }, // e.g. “Team lead — frontend”
    year: { type: String, default: '', trim: true, maxlength: 20 },
    highlights: { type: [String], default: [] }, // key results, e.g. “Cut load time by 40%”
    // ---- Case-study details (all optional; empty values are simply not shown) ----
    tagline: { type: String, default: '', trim: true, maxlength: 200 },
    client: { type: String, default: '', trim: true, maxlength: 120 },
    projectStatus: { type: String, enum: PROJECT_STAGES, default: '' },
    duration: { type: String, default: '', trim: true, maxlength: 60 },
    teamSize: { type: String, default: '', trim: true, maxlength: 60 },
    challenge: { type: String, default: '', maxlength: 3000 },
    solution: { type: String, default: '', maxlength: 3000 },
    outcome: { type: String, default: '', maxlength: 3000 },
    metrics: { type: [new mongoose.Schema({ value: String, label: String }, { _id: false })], default: [] },
    features: { type: [new mongoose.Schema({ title: String, description: String }, { _id: false })], default: [] },
    links: { type: [new mongoose.Schema({ label: String, url: String }, { _id: false })], default: [] },
    videoUrl: { type: String, default: '' },
    testimonial: {
      type: new mongoose.Schema({ quote: String, author: String, role: String }, { _id: false }),
      default: () => ({}),
    },
    demoUrl: { type: String, default: '' },
    repoUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    order: { type: Number, default: 0 },
    seo: { type: seoFields, default: () => ({}) },
    publishedAt: Date,
  },
  { timestamps: true },
);

projectSchema.index({ status: 1, order: 1 });
projectSchema.index({ status: 1, featured: 1 });

export default mongoose.model('Project', projectSchema);
