import type { CollectionConfig } from 'payload'
import { readPublishedContent } from '../access/readPublishedContent'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'category', 'client', 'date'],
  },
  access: {
    read: readPublishedContent,
  },
  versions: {
    drafts: true,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'sourcePath',
      type: 'text',
      unique: true,
      admin: { hidden: true },
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Studio', value: 'studio' },
        { label: 'Kantoor', value: 'office' },
        { label: 'Hospitality', value: 'hospitality' },
        { label: 'Home theater', value: 'home-theater' },
        { label: 'Zakelijk', value: 'commercial' },
      ],
    },
    { name: 'client', type: 'text' },
    { name: 'date', type: 'date' },
    { name: 'panels', type: 'number', min: 0 },
    { name: 'story', type: 'richText' },
    { name: 'testimonial', type: 'textarea' },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'gallery',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
    {
      name: 'stats',
      type: 'array',
      fields: [
        { name: 'icon', type: 'text' },
        { name: 'value', type: 'text', required: true },
      ],
    },
  ],
}
