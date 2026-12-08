backend:
  name: git-gateway
  branch: main

media_folder: "public/images"
public_folder: "/images"

collections:
  # ===== PAGINA'S =====
  - name: "pages"
    label: "📄 Pagina's"
    description: "Bewerk de tekst op alle pagina's van de website"
    files:
      - name: "home"
        label: "🏠 Homepage"
        file: "public/data/home.json"
        fields:
          - {label: "Hero Badge", name: "hero_badge", widget: "string"}
          - {label: "Hero Title", name: "hero_title", widget: "string", default: "Transform Your Space with <span>Precision Acoustics</span>"}
          - {label: "Hero Description", name: "hero_description", widget: "text", default: "Where science meets design. Professional acoustic solutions backed by technical innovation and sustainable materials."}
          - {label: "Hero Button Text", name: "hero_button_text", widget: "string", default: "REQUEST PROJECT SUPPORT"}
          - {label: "Hero Button URL", name: "hero_button_url", widget: "string", default: "/contact.html"}
          - {label: "Hero Secondary Text", name: "hero_secondary_text", widget: "string", default: "DISCOVER OUR PANELS"}
          - {label: "Hero Secondary URL", name: "hero_secondary_url", widget: "string", default: "/products.html"}
          
          - label: "Trust Badges"
            name: "trust_badges"
            widget: "list"
            fields:
              - {label: "Icon", name: "icon", widget: "string", default: "fa-fire-extinguisher"}
              - {label: "Text", name: "text", widget: "string", default: "Class A Fire Rated"}
          
          - label: "Who We Are Section"
            name: "who_we_are"
            widget: "object"
            fields:
              - {label: "Title", name: "title", widget: "string", default: "Who We Are"}
              - {label: "Text", name: "text", widget: "markdown", default: "Based in the Netherlands, we at Acoustific have extensive experience..."}
              - {label: "Stats", name: "stats", widget: "list", fields: [
                  {label: "Number", name: "number", widget: "string"},
                  {label: "Label", name: "label", widget: "string"}
                ]}
          
          - label: "What We Do Section"
            name: "what_we_do"
            widget: "list"
            fields:
              - {label: "Title", name: "title", widget: "string"}
              - {label: "Description", name: "description", widget: "text"}
          
          - label: "Core Values"
            name: "core_values"
            widget: "list"
            fields:
              - {label: "Icon", name: "icon", widget: "string"}
              - {label: "Title", name: "title", widget: "string"}
              - {label: "Description", name: "description", widget: "text"}
      
      - name: "about"
        label: "📖 About Us"
        file: "public/data/about.json"
        fields:
          - {label: "Page Title", name: "page_title", widget: "string", default: "About Acoustific"}
          - {label: "Hero Title", name: "hero_title", widget: "string", default: "Where <span>Sound</span> Meets <span>Science</span>"}
          - {label: "Hero Description", name: "hero_description", widget: "text", default: "Discover the story behind Acoustific – where science meets design to create perfect acoustics for every space."}
          
          - label: "Our Story"
            name: "our_story"
            widget: "object"
            fields:
              - {label: "Title", name: "title", widget: "string", default: "Our Story"}
              - {label: "Content", name: "content", widget: "markdown"}
          
          - label: "Mission & Vision"
            name: "mission_vision"
            widget: "object"
            fields:
              - {label: "Mission", name: "mission", widget: "markdown"}
              - {label: "Vision", name: "vision", widget: "markdown"}
          
          - label: "Team Members"
            name: "team"
            widget: "list"
            fields:
              - {label: "Name", name: "name", widget: "string"}
              - {label: "Role", name: "role", widget: "string"}
              - {label: "Image", name: "image", widget: "image"}
              - {label: "Bio", name: "bio", widget: "text"}
      
      - name: "services"
        label: "🔧 Services"
        file: "public/data/services.json"
        fields:
          - {label: "Page Title", name: "page_title", widget: "string", default: "Our Services"}
          - {label: "Hero Title", name: "hero_title", widget: "string", default: "Noise <span>Control Engineering</span>"}
          - {label: "Hero Description", name: "hero_description", widget: "text"}
          
          - label: "Services List"
            name: "services_list"
            widget: "list"
            fields:
              - {label: "Icon", name: "icon", widget: "string"}
              - {label: "Title", name: "title", widget: "string"}
              - {label: "Description", name: "description", widget: "text"}
          
          - label: "Why Choose Us"
            name: "why_choose_us"
            widget: "list"
            fields:
              - {label: "Icon", name: "icon", widget: "string"}
              - {label: "Title", name: "title", widget: "string"}
              - {label: "Description", name: "description", widget: "text"}
      
      - name: "contact"
        label: "📞 Contact"
        file: "public/data/contact.json"
        fields:
          - {label: "Page Title", name: "page_title", widget: "string", default: "Contact Us"}
          - {label: "Hero Title", name: "hero_title", widget: "string", default: "Start Your<span> Acoustic Journey</span>"}
          - {label: "Hero Description", name: "hero_description", widget: "text"}
          
          - label: "Contact Information"
            name: "contact_info"
            widget: "object"
            fields:
              - {label: "Address", name: "address", widget: "string", default: "Nederhof 3Q, 5251 JS Berlicum"}
              - {label: "Phone", name: "phone", widget: "string", default: "+31 73 3690489"}
              - {label: "Email", name: "email", widget: "string", default: "info@acoustific.com"}
              - {label: "Business Hours", name: "hours", widget: "text", default: "Mon-Fri: 9:00-17:00"}
          
          - label: "Form Settings"
            name: "form_settings"
            widget: "object"
            fields:
              - {label: "Form Title", name: "title", widget: "string", default: "Send Us a Message"}
              - {label: "Form Description", name: "description", widget: "text", default: "Ready to improve your acoustics? Tell us about your project."}
      
      - name: "collaborate"
        label: "🤝 Collaborate"
        file: "public/data/collaborate.json"
        fields:
          - {label: "Page Title", name: "page_title", widget: "string", default: "Partner with Acoustific"}
          - {label: "Hero Title", name: "hero_title", widget: "string", default: "<span>Collaborate</span> with Acoustific"}
          - {label: "Hero Description", name: "hero_description", widget: "text"}
          
          - label: "Partnership Benefits"
            name: "benefits"
            widget: "list"
            fields:
              - {label: "Icon", name: "icon", widget: "string"}
              - {label: "Title", name: "title", widget: "string"}
              - {label: "Description", name: "description", widget: "text"}
          
          - label: "Partnership Models"
            name: "partnership_models"
            widget: "list"
            fields:
              - {label: "Title", name: "title", widget: "string"}
              - {label: "Description", name: "description", widget: "text"}
              - {label: "Tags", name: "tags", widget: "list", field: {label: "Tag", name: "tag", widget: "string"}}
      
      - name: "gallery"
        label: "🖼️ Gallery Page"
        file: "public/data/gallery.json"
        fields:
          - {label: "Page Title", name: "page_title", widget: "string", default: "Project Gallery"}
          - {label: "Hero Title", name: "hero_title", widget: "string", default: "Project <span>Gallery</span>"}
          - {label: "Hero Description", name: "hero_description", widget: "text"}
          
          - label: "Statistics"
            name: "stats"
            widget: "list"
            fields:
              - {label: "Number", name: "number", widget: "string"}
              - {label: "Label", name: "label", widget: "string"}

  # ===== PRODUCTEN =====
  - name: "products"
    label: "🛍️ Producten"
    folder: "public/products-data"
    create: true
    slug: "{{slug}}"
    fields:
      - {label: "Product Name", name: "title", widget: "string"}
      - {label: "Slug", name: "slug", widget: "string"}
      - {label: "Category", name: "category", widget: "select", options: ["Absorption", "Bass Traps", "Diffusers", "Ceiling", "Art Panels", "Bundles"]}
      - {label: "Price (€)", name: "price", widget: "number", valueType: "float"}
      - {label: "Old Price (€)", name: "old_price", widget: "number", valueType: "float", required: false}
      - {label: "SKU", name: "sku", widget: "string"}
      - {label: "Dimensions", name: "dimensions", widget: "string"}
      - {label: "Thickness", name: "thickness", widget: "string"}
      - {label: "NRC Rating", name: "nrc", widget: "string"}
      - {label: "Fire Rating", name: "fire_rating", widget: "string"}
      - {label: "Description", name: "description", widget: "markdown"}
      - {label: "Main Image", name: "image", widget: "image"}
      - {label: "Gallery Images", name: "gallery", widget: "list", field: {label: "Image", name: "image", widget: "image"}}
      - {label: "Key Features", name: "features", widget: "list", field: {label: "Feature", name: "feature", widget: "string"}}
      - label: "Wood Options"
        name: "wood_options"
        widget: "list"
        fields:
          - {label: "Name", name: "name", widget: "string"}
          - {label: "Image", name: "image", widget: "image"}
      - label: "Color Options"
        name: "color_options"
        widget: "list"
        fields:
          - {label: "Name", name: "name", widget: "string"}
          - {label: "RAL Code", name: "ral", widget: "string"}
          - {label: "Color", name: "color", widget: "color"}

  # ===== GALLERY PROJECTEN =====
  - name: "projects"
    label: "📸 Gallery Projecten"
    folder: "public/projects-data"
    create: true
    slug: "{{slug}}"
    fields:
      - {label: "Project Name", name: "title", widget: "string"}
      - {label: "Slug", name: "slug", widget: "string"}
      - {label: "Category", name: "category", widget: "select", options: ["Studio", "Office", "Hospitality", "Home Theater", "Commercial"]}
      - {label: "Client", name: "client", widget: "string"}
      - {label: "Completion Date", name: "date", widget: "date"}
      - {label: "Number of Panels", name: "panels", widget: "number"}
      - {label: "Story", name: "story", widget: "markdown"}
      - {label: "Testimonial", name: "testimonial", widget: "text"}
      - {label: "Main Image", name: "image", widget: "image"}
      - {label: "Gallery", name: "gallery", widget: "list", field: {label: "Image", name: "image", widget: "image"}}
      - label: "Stats"
        name: "stats"
        widget: "list"
        fields:
          - {label: "Icon", name: "icon", widget: "string"}
          - {label: "Value", name: "value", widget: "string"}

  # ===== BLOG =====
  - name: "blog"
    label: "📝 Blog"
    folder: "public/blog-data"
    create: true
    slug: "{{slug}}"
    fields:
      - {label: "Title", name: "title", widget: "string"}
      - {label: "Slug", name: "slug", widget: "string"}
      - {label: "Author", name: "author", widget: "string"}
      - {label: "Date", name: "date", widget: "datetime"}
      - {label: "Category", name: "category", widget: "select", options: ["Studio Acoustics", "Home Office", "Hospitality", "Product Guides"]}
      - {label: "Featured Image", name: "image", widget: "image"}
      - {label: "Excerpt", name: "excerpt", widget: "text"}
      - {label: "Content", name: "body", widget: "markdown"}
      - {label: "Featured Post", name: "featured", widget: "boolean", default: false}