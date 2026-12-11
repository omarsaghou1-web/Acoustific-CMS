import type { CollectionConfig } from 'payload'
import { readPublishedContent } from '../access/readPublishedContent'

export const Blog: CollectionConfig = {
  slug: 'blog',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'author', 'date', 'featured'],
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
    { name: 'author', type: 'text' },
    { name: 'date', type: 'date', required: true },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Studioakoestiek', value: 'studio-acoustics' },
        { label: 'Thuiswerkplek', value: 'home-office' },
        { label: 'Hospitality', value: 'hospitality' },
        { label: 'Productgidsen', value: 'product-guides' },
        { label: 'Kantoorakoestiek', value: 'office-acoustics' },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    { name: 'excerpt', type: 'textarea', required: true },
    { name: 'body', type: 'richText', required: true },
    { name: 'featured', type: 'checkbox', defaultValue: false },
  ],
}
