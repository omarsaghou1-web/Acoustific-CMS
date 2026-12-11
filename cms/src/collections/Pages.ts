import type { CollectionConfig } from 'payload'
import { readPublishedContent } from '../access/readPublishedContent'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    singular: 'Pagina',
    plural: "Pagina's",
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'pageType', 'updatedAt'],
  },
  access: {
    read: readPublishedContent,
  },
  versions: {
    drafts: true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'sourcePath',
      type: 'text',
      unique: true,
      admin: { hidden: true },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
    },
    {
      name: 'contentText',
      type: 'textarea',
      admin: {
        description: 'Imported text from the existing public website.',
      },
    },
    {
      name: 'images',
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
      name: 'pageType',
      type: 'select',
      required: true,
      options: [
        { label: 'Homepage', value: 'home' },
        { label: 'Over ons', value: 'about' },
        { label: 'Diensten', value: 'services' },
        { label: 'Contact', value: 'contact' },
        { label: 'Samenwerken', value: 'collaborate' },
        { label: 'Projectgalerij', value: 'gallery' },
        { label: 'Overig', value: 'other' },
      ],
    },
    {
      name: 'hero',
      type: 'group',
      fields: [
        { name: 'badge', type: 'text' },
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
        {
          name: 'primaryButton',
          type: 'group',
          fields: [
            { name: 'label', type: 'text' },
            { name: 'url', type: 'text' },
          ],
        },
        {
          name: 'secondaryButton',
          type: 'group',
          fields: [
            { name: 'label', type: 'text' },
            { name: 'url', type: 'text' },
          ],
        },
      ],
    },
    {
      name: 'trustBadges',
      type: 'array',
      fields: [
        { name: 'icon', type: 'text' },
        { name: 'text', type: 'text', required: true },
      ],
    },
    {
      name: 'sections',
      type: 'array',
      fields: [
        {
          name: 'sectionType',
          type: 'select',
          required: true,
          options: [
            { label: 'Tekst', value: 'text' },
            { label: 'Kenmerken', value: 'features' },
            { label: 'Statistieken', value: 'stats' },
            { label: 'Team', value: 'team' },
            { label: 'Contact', value: 'contact' },
          ],
        },
        { name: 'heading', type: 'text' },
        { name: 'body', type: 'richText' },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'items',
          type: 'array',
          fields: [
            { name: 'title', type: 'text' },
            { name: 'description', type: 'textarea' },
            { name: 'icon', type: 'text' },
            { name: 'value', type: 'text' },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
            },
            { name: 'link', type: 'text' },
          ],
        },
      ],
    },
    {
      name: 'contactInfo',
      type: 'group',
      fields: [
        { name: 'address', type: 'text' },
        { name: 'phone', type: 'text' },
        { name: 'email', type: 'email' },
        { name: 'hours', type: 'textarea' },
      ],
    },
    {
      name: 'formSettings',
      type: 'group',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
}
