import type { CollectionConfig } from 'payload'
import { readPublishedContent } from '../access/readPublishedContent'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'category', 'price', 'updatedAt'],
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
        { label: 'Absorptie', value: 'absorption' },
        { label: 'Basstraps', value: 'bass-traps' },
        { label: 'Diffusers', value: 'diffusers' },
        { label: 'Plafond', value: 'ceiling' },
        { label: 'Art Panels', value: 'art-panels' },
        { label: 'Bundles', value: 'bundles' },
        { label: 'Printing', value: 'printing' },
        { label: 'Materials', value: 'materials' },
        { label: 'Insulation', value: 'insulation' },
        { label: 'Hybrid Panels', value: 'hybrid' },
      ],
    },
    { name: 'productUrl', type: 'text' },
    { name: 'cardLabel', type: 'text' },
    { name: 'availability', type: 'text' },
    { name: 'priceLabel', type: 'text' },
    { name: 'price', type: 'number', required: true, min: 0 },
    { name: 'oldPrice', type: 'number', min: 0 },
    { name: 'sku', type: 'text', unique: true, index: true },
    { name: 'dimensions', type: 'text' },
    { name: 'thickness', type: 'text' },
    { name: 'nrc', type: 'text' },
    { name: 'fireRating', type: 'text' },
    { name: 'description', type: 'richText' },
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
      name: 'features',
      type: 'array',
      fields: [{ name: 'feature', type: 'text', required: true }],
    },
    {
      name: 'woodOptions',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'colorOptions',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'ral', type: 'text' },
        { name: 'color', type: 'text' },
      ],
    },
  ],
}
