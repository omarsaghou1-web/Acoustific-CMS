import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Products } from './collections/Products'
import { Projects } from './collections/Projects'
import { Blog } from './collections/Blog'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
  : ['http://localhost:5502', 'http://127.0.0.1:5502']

const requiredEnv = (name: string) => {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} must be set in the environment.`)
  }
  return value
}

const databaseDriver =
  process.env.DATABASE_DRIVER ?? (process.env.NODE_ENV === 'production' ? undefined : 'sqlite')

const db =
  databaseDriver === 'postgres'
    ? postgresAdapter({
        pool: {
          connectionString: requiredEnv('DATABASE_URL'),
        },
      })
    : databaseDriver === 'sqlite'
      ? sqliteAdapter({
          client: {
            url: process.env.DATABASE_URL || 'file:./payload.db',
          },
        })
      : (() => {
          throw new Error('Set DATABASE_DRIVER to "postgres" or "sqlite".')
        })()

const mediaStorageProvider =
  process.env.MEDIA_STORAGE_PROVIDER ??
  (process.env.NODE_ENV === 'production' ? undefined : 'local')

if (mediaStorageProvider !== 'local' && mediaStorageProvider !== 'supabase-s3') {
  throw new Error('Set MEDIA_STORAGE_PROVIDER to "local" or "supabase-s3".')
}

const storagePlugins =
  mediaStorageProvider === 'supabase-s3'
    ? [
        s3Storage({
          collections: {
            media: {
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) => {
                const bucket = requiredEnv('SUPABASE_STORAGE_BUCKET')
                const projectURL = new URL(requiredEnv('SUPABASE_URL'))
                const key = prefix ? `${prefix}/${filename}` : filename
                const publicURL = new URL(
                  `/storage/v1/object/public/${encodeURIComponent(bucket)}`,
                  projectURL.origin,
                )
                const encodedKey = key.split('/').map(encodeURIComponent).join('/')
                return `${publicURL.toString()}/${encodedKey}`
              },
            },
          },
          bucket: requiredEnv('SUPABASE_STORAGE_BUCKET'),
          config: {
            credentials: {
              accessKeyId: requiredEnv('SUPABASE_S3_ACCESS_KEY_ID'),
              secretAccessKey: requiredEnv('SUPABASE_S3_SECRET_ACCESS_KEY'),
            },
            endpoint: requiredEnv('SUPABASE_S3_ENDPOINT'),
            forcePathStyle: true,
            region: requiredEnv('SUPABASE_S3_REGION'),
          },
        }),
      ]
    : []

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_URL,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Pages, Products, Projects, Blog],
  cors: corsOrigins,
  editor: lexicalEditor(),
  secret:
    process.env.PAYLOAD_SECRET ||
    (() => {
      throw new Error('PAYLOAD_SECRET must be set in the environment.')
    })(),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db,
  sharp,
  plugins: storagePlugins,
})
