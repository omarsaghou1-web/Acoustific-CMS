import 'dotenv/config'
import { JSDOM } from 'jsdom'
import path from 'node:path'
import fs from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import type { Blog as CMSBlog, Page as CMSPage, Product as CMSProduct } from '../src/payload-types'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const cmsDir = path.resolve(scriptDir, '..')
const websiteDir = path.resolve(cmsDir, '..')
const pagesDir = path.join(websiteDir, 'Home')
const excludedPages = new Set([
  '404.html',
  'cart.html',
  'order-confirmation.html',
  'payment-failed.html',
  'payment-processing.html',
  'test-payment.html',
])

type ImageAsset = {
  filePath: string
  sourcePath: string
  alt: string
}

const imageBySourcePath = new Map<string, number>()
const slugify = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const cleanText = (value: string) =>
  value
    .replace(/[\t\r\f ]+/g, ' ')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')

const readPage = async (fileName: string) => {
  const filePath = path.join(pagesDir, fileName)
  const html = await fs.readFile(filePath, 'utf8')
  const dom = new JSDOM(html)
  const { document } = dom.window
  const title = document.querySelector('title')?.textContent?.trim() || path.basename(fileName, '.html')
  const description =
    document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || ''
  const main = document.querySelector('main') || document.body

  main
    .querySelectorAll('script,style,noscript,svg,canvas,nav,footer,form,button,input,select,textarea')
    .forEach((element) => element.remove())

  const markedHtml = main.innerHTML
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(h[1-6]|p|li|div|section|article|blockquote|dt|dd|ul|ol|tr)>/gi, '\n')
  const bodyText = cleanText(new JSDOM(markedHtml).window.document.body.textContent || '')

  const images: ImageAsset[] = []
  for (const image of main.querySelectorAll('img[src]')) {
    const src = image.getAttribute('src')?.split(/[?#]/, 1)[0]
    if (!src || /^(?:https?:|data:|blob:)/i.test(src)) continue

    const candidates = src.startsWith('./images/')
      ? [path.join(pagesDir, src.slice(2)), path.join(websiteDir, 'public', src.slice(2))]
      : src.startsWith('/images/')
        ? [path.join(websiteDir, 'public', src.slice(1)), path.join(pagesDir, src.slice(1))]
        : [path.resolve(pagesDir, src)]

    let resolvedPath: string | undefined
    for (const candidate of candidates) {
      try {
        await fs.access(candidate)
        resolvedPath = candidate
        break
      } catch {
        continue
      }
    }

    if (!resolvedPath || !/\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(resolvedPath)) continue
    images.push({
      filePath: resolvedPath,
      sourcePath: path.relative(websiteDir, resolvedPath).replace(/\\/g, '/'),
      alt: image.getAttribute('alt')?.trim() || path.basename(resolvedPath, path.extname(resolvedPath)),
    })
  }

  dom.window.close()
  return { fileName, title, description, bodyText, images }
}

const toLexicalText = (value: string): NonNullable<CMSBlog['body']> => ({
  root: {
    children: value
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => ({
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal' as const,
            style: '',
            text: line,
            type: 'text' as const,
            version: 1,
          },
        ],
        direction: 'ltr' as const,
        format: '',
        indent: 0,
        type: 'paragraph' as const,
        version: 1,
      })),
    direction: 'ltr' as const,
    format: '',
    indent: 0,
    type: 'root' as const,
    version: 1,
  },
})

const importContent = async () => {
  const payload = await getPayload({ config })
  const htmlFiles = (await fs.readdir(pagesDir))
    .filter((name) => name.endsWith('.html') && !excludedPages.has(name))
    .sort()
  const pages = await Promise.all(htmlFiles.map(readPage))
  const projects = [
    {
      title: 'Recording Studio',
      category: 'studio',
      candidates: ['ProjectBanner.webp', 'studio.webp', 'Afbeelding3.webp', 'hero-banner.webp'],
    },
    {
      title: 'Meeting Room',
      category: 'office',
      candidates: ['Showroom.webp', 'IMG-20251.webp', 'hero-banner.webp'],
    },
    {
      title: 'Music Studio',
      category: 'studio',
      candidates: ['StudioPiano.webp', 'MusicBlog11.webp', 'studio.webp', 'hero-banner.webp'],
    },
    {
      title: 'Home Theater',
      category: 'home-theater',
      candidates: ['Kitchen.webp', 's10room.webp', 'BundleStudio.webp', 'hero-banner.webp'],
    },
    {
      title: 'Office Space',
      category: 'office',
      candidates: ['Thermal.webp', 'Afbeelding1.webp', 'HeroImage.webp', 'hero-banner.webp'],
    },
  ] as const
  const assets = new Map<string, ImageAsset>()
  for (const page of pages) {
    for (const image of page.images) {
      if (!assets.has(image.sourcePath)) assets.set(image.sourcePath, image)
    }
  }
  const projectImages = new Map<string, string>()
  for (const project of projects) {
    for (const candidate of project.candidates) {
      const filePath = path.join(pagesDir, 'images', candidate)
      try {
        await fs.access(filePath)
      } catch {
        continue
      }
      const sourcePath = path.relative(websiteDir, filePath).replace(/\\/g, '/')
      if (!assets.has(sourcePath)) {
        assets.set(sourcePath, {
          filePath,
          sourcePath,
          alt: `${project.title} acoustic installation`,
        })
      }
      projectImages.set(project.title, sourcePath)
      break
    }
  }

  const mediaByBasename = new Map<string, number>()
  let mediaCreated = 0
  for (const asset of assets.values()) {
    const existing = await payload.find({
      collection: 'media',
      where: { sourcePath: { equals: asset.sourcePath } },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) {
      imageBySourcePath.set(asset.sourcePath, existing.docs[0].id)
      mediaByBasename.set(path.basename(asset.filePath).toLowerCase(), existing.docs[0].id)
      continue
    }

    const sameName = mediaByBasename.get(path.basename(asset.filePath).toLowerCase())
    if (sameName) {
      imageBySourcePath.set(asset.sourcePath, sameName)
      continue
    }

    const media = await payload.create({
      collection: 'media',
      data: { alt: asset.alt, sourcePath: asset.sourcePath },
      filePath: asset.filePath,
    })
    imageBySourcePath.set(asset.sourcePath, media.id)
    mediaByBasename.set(path.basename(asset.filePath).toLowerCase(), media.id)
    mediaCreated += 1
  }

  let pagesCreated = 0
  let pagesUpdated = 0
  let pagesSkipped = 0
  for (const page of pages) {
    const sourcePath = `Home/${page.fileName}`
    const slug = page.fileName === 'index.html' ? 'home' : slugify(path.basename(page.fileName, '.html'))
    const pageType: CMSPage['pageType'] =
      slug === 'home'
        ? 'home'
        : slug === 'about'
          ? 'about'
          : slug === 'services'
            ? 'services'
            : slug === 'contact'
              ? 'contact'
              : slug === 'collaborate'
                ? 'collaborate'
                : slug === 'projects'
                  ? 'gallery'
                  : 'other'
    const imageRelations = page.images
      .map((image) => imageBySourcePath.get(image.sourcePath))
      .filter((id): id is number => id !== undefined)
      .map((id) => ({ image: id }))
    const data = {
      title: page.title,
      slug,
      pageType,
      sourcePath,
      metaDescription: page.description,
      contentText: page.bodyText,
      images: imageRelations,
      _status: 'published' as const,
    }
    const existing = await payload.find({
      collection: 'pages',
      where: { sourcePath: { equals: sourcePath } },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) {
      await payload.update({
        collection: 'pages',
        id: existing.docs[0].id,
        data,
        draft: false,
      })
      pagesUpdated += 1
      continue
    }

    const slugExists = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    if (slugExists.docs[0]) {
      pagesSkipped += 1
      console.warn(`Skipped page ${sourcePath}: slug "${slug}" already belongs to another document.`)
      continue
    }

    await payload.create({ collection: 'pages', data, draft: false })
    pagesCreated += 1
  }

  let projectsCreated = 0
  let projectsUpdated = 0
  let projectsSkipped = 0
  for (const project of projects) {
    const slug = slugify(project.title)
    const imageSourcePath = projectImages.get(project.title)
    const sourcePath = `Home/projects.html#${slug}`
    const existing = await payload.find({
      collection: 'projects',
      where: { sourcePath: { equals: sourcePath } },
      limit: 1,
      depth: 0,
    })
    const data = {
      title: project.title,
      slug,
      category: project.category,
      sourcePath,
      _status: 'published' as const,
      ...(imageSourcePath && imageBySourcePath.has(imageSourcePath)
        ? { image: imageBySourcePath.get(imageSourcePath) }
        : {}),
    }
    if (existing.docs[0]) {
      await payload.update({
        collection: 'projects',
        id: existing.docs[0].id,
        data,
        draft: false,
      })
      projectsUpdated += 1
    } else {
      const slugExists = await payload.find({
        collection: 'projects',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 0,
      })
      if (slugExists.docs[0]) {
        projectsSkipped += 1
        console.warn(`Skipped project ${sourcePath}: slug "${slug}" already belongs to another document.`)
        continue
      }
      await payload.create({ collection: 'projects', data, draft: false })
      projectsCreated += 1
    }
  }

  const blogDom = new JSDOM(await fs.readFile(path.join(pagesDir, 'blog.html'), 'utf8'))
  const blogCards = [...blogDom.window.document.querySelectorAll('.blog-card')]
  const articlePages: Record<string, string> = {
    '/Home-Solutions': 'HomeBlog.html',
    '/Hospitality': 'hospitality.html',
    '/MusicBlog': 'MusicBlog.html',
    '/Meeting-Rooms': 'PublicRoom.html',
  }
  const blogCategory: Record<string, NonNullable<CMSBlog['category']>> = {
    home: 'home-office',
    hospitality: 'hospitality',
    music: 'studio-acoustics',
    office: 'office-acoustics',
  }
  let blogsCreated = 0
  let blogsUpdated = 0
  let blogsSkipped = 0
  for (const card of blogCards) {
    const href = card.getAttribute('href') || ''
    const title = card.querySelector('.blog-card-title')?.textContent?.trim()
    const excerpt = card.querySelector('.blog-card-excerpt')?.textContent?.trim()
    const imageSrc = card.querySelector('img')?.getAttribute('src')?.split(/[?#]/, 1)[0]
    const dateText = card.querySelector('.blog-card-meta span')?.textContent?.trim() || ''
    const date = new Date(dateText)
    if (!title || !excerpt || !Number.isFinite(date.getTime())) {
      console.warn(`Skipped blog card ${href}: missing title, excerpt, or valid publication date.`)
      continue
    }
    const articleFile = articlePages[href]
    const article = articleFile ? pages.find((page) => page.fileName === articleFile) : undefined
    const slug = slugify(href.replace(/^\//, ''))
    const sourcePath = `Home/blog.html#${slug}`
    const categoryKey = card.getAttribute('data-category') || ''
    const category = blogCategory[categoryKey]
    if (!category) {
      console.warn(`Skipped blog card ${href}: unsupported category "${categoryKey}".`)
      continue
    }
    const imageSource = imageSrc
      ? pages.flatMap((page) => page.images).find((asset) => path.basename(asset.filePath) === path.basename(imageSrc))
      : undefined
    const data = {
      title,
      slug,
      sourcePath,
      category,
      date: date.toISOString().slice(0, 10),
      excerpt,
      body: toLexicalText(article?.bodyText || excerpt),
      featured: href === '/Home-Solutions',
      _status: 'published' as const,
      ...(imageSource ? { image: imageBySourcePath.get(imageSource.sourcePath) } : {}),
    }
    const existing = await payload.find({
      collection: 'blog',
      where: { sourcePath: { equals: sourcePath } },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) {
      await payload.update({
        collection: 'blog',
        id: existing.docs[0].id,
        data,
        draft: false,
      })
      blogsUpdated += 1
    } else {
      const slugExists = await payload.find({
        collection: 'blog',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 0,
      })
      if (slugExists.docs[0]) {
        blogsSkipped += 1
        console.warn(`Skipped blog ${sourcePath}: slug "${slug}" already belongs to another document.`)
        continue
      }
      await payload.create({ collection: 'blog', data, draft: false })
      blogsCreated += 1
    }
  }
  blogDom.window.close()

  const productDom = new JSDOM(await fs.readFile(path.join(pagesDir, 'products.html'), 'utf8'))
  const productCards = [...productDom.window.document.querySelectorAll('.product-type-card')]
  const productCategory: Record<string, NonNullable<CMSProduct['category']>> = {
    ceiling: 'ceiling',
    bass: 'bass-traps',
    art: 'art-panels',
    absorption: 'absorption',
    printing: 'printing',
    materials: 'materials',
    diffusion: 'diffusers',
    insulation: 'insulation',
    abfusers: 'hybrid',
  }
  let productsCreated = 0
  let productsUpdated = 0
  let productsSkipped = 0
  for (const card of productCards) {
    const title = card.querySelector('h3')?.textContent?.trim()
    const href = card.getAttribute('href') || ''
    const description = card.querySelector('.product-type-description')?.textContent?.trim() || ''
    const priceText = card.querySelector('.price-tag')?.textContent?.trim() || ''
    const priceMatch =
      (card.getAttribute('aria-label') || '').match(/€\s*([\d.,]+)/)?.[1] ||
      priceText.match(/\d[\d.,]*/)?.[0]
    const price = priceMatch
      ? Number(priceMatch.includes(',') && priceMatch.includes('.')
        ? priceMatch.replace(/\./g, '').replace(',', '.')
        : priceMatch.replace(',', '.'))
      : Number.NaN
    if (!title || !href || !Number.isFinite(price)) {
      productsSkipped += 1
      console.warn(`Skipped product card ${href || '(missing URL)'}: missing title, URL, or numeric price.`)
      continue
    }
    const section = card.closest('.category-section')
    const category = productCategory[section?.id || '']
    if (!category) {
      productsSkipped += 1
      console.warn(`Skipped product card ${href}: unknown category section "${section?.id || ''}".`)
      continue
    }
    const imageSrc = card.querySelector('img')?.getAttribute('src')?.split(/[?#]/, 1)[0]
    const image = imageSrc
      ? pages.flatMap((page) => page.images).find((asset) => path.basename(asset.filePath) === path.basename(imageSrc))
      : undefined
    const slug = slugify(href.replace(/^\//, '').replace(/\.html$/i, ''))
    const sourcePath = `Home/products.html#${slug}`
    const data = {
      title,
      slug,
      category,
      productUrl: href,
      sourcePath,
      cardLabel: card.querySelector('.product-type-tag')?.textContent?.trim() || '',
      availability: card.querySelector('.product-type-status')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      priceLabel: priceText || priceMatch || '',
      price,
      description: toLexicalText(description),
      _status: 'published' as const,
      ...(image ? { image: imageBySourcePath.get(image.sourcePath) } : {}),
    }
    const existing = await payload.find({
      collection: 'products',
      where: { sourcePath: { equals: sourcePath } },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) {
      await payload.update({
        collection: 'products',
        id: existing.docs[0].id,
        data,
        draft: false,
      })
      productsUpdated += 1
    } else {
      const slugExists = await payload.find({
        collection: 'products',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 0,
      })
      if (slugExists.docs[0]) {
        productsSkipped += 1
        console.warn(`Skipped product ${sourcePath}: slug "${slug}" already belongs to another document.`)
        continue
      }
      await payload.create({ collection: 'products', data, draft: false })
      productsCreated += 1
    }
  }
  productDom.window.close()

  console.log(
    JSON.stringify(
      {
        importedMedia: mediaCreated,
        importedPages: pagesCreated,
        updatedPages: pagesUpdated,
        skippedPages: pagesSkipped,
        importedProjects: projectsCreated,
        updatedProjects: projectsUpdated,
        skippedProjects: projectsSkipped,
        importedProducts: productsCreated,
        updatedProducts: productsUpdated,
        skippedProducts: productsSkipped,
        importedBlogs: blogsCreated,
        updatedBlogs: blogsUpdated,
        skippedBlogs: blogsSkipped,
      },
      null,
      2,
    ),
  )

  await payload.destroy()
}

importContent().catch((error: unknown) => {
  console.error('Website content import failed:', error)
  process.exitCode = 1
})
