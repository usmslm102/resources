import {
  BriefcaseBusiness, Cloud, Code2, Layers3, Palette, Sparkles, Wrench,
} from 'lucide-react'
import source from '../assets/resources.json'

const tagAliases: Record<string, string> = {
  'data-structure-algo': 'ds-algo',
  'distributedsystems': 'distributed-systems',
  'job': 'jobs',
  'js': 'javascript',
  'k8s': 'kubernetes',
  'productmanagement': 'product-management',
  'react-js': 'react',
  'reactnative': 'react-native',
  'reading': 'read',
  'systemdesign': 'system-design',
}

const names: Record<string, string> = {
  ai: 'AI', aws: 'AWS', baas: 'BaaS', css: 'CSS', dotnet: '.NET', csharp: 'C#',
  'ds-algo': 'Data structures & algorithms', 'lc': 'LeetCode', 'dp': 'Dynamic programming',
  github: 'GitHub', html: 'HTML', ide: 'IDE', javascript: 'JavaScript', llm: 'LLM',
  mcp: 'MCP', nextjs: 'Next.js', oop: 'OOP', photos: 'Photos', powershell: 'PowerShell',
  shadcn: 'shadcn/ui', typescript: 'TypeScript', ui: 'UI', youtube: 'YouTube',
}

const tagLabels: Record<string, string> = {
  'baas': 'BaaS',
  'cs': 'Computer science',
  'klm': 'Knowledge management',
  'read': 'Reading',
  'infra/deployment': 'Deployment',
  'resume-scanner-ats': 'Resume scanners & ATS',
  'ds-algo/binarytree': 'Binary trees',
  'ds-algo/dp': 'Dynamic programming',
  'ds-algo/graphs': 'Graphs',
  'ds-algo/lc': 'LeetCode practice',
  'tools/drawing': 'Drawing tools',
  'web-ide': 'Web IDE',
}

function humanize(value: string) {
  let decoded = value
  try { decoded = decodeURIComponent(value) } catch { /* Keep the original path. */ }

  return decoded
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map(word => names[word.toLowerCase()] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function normalizeTag(tag: string) {
  const lower = tag.toLowerCase()
  return tagAliases[lower] ?? lower
}

export function tagLabel(tag: string) {
  return tagLabels[tag] ?? tag.split('/').map(humanize).join(' / ')
}

export const topics = [
  { id: 'frontend', label: 'Frontend', icon: Code2, tags: 'react react-native javascript typescript html css tailwind-css shadcn nextjs web animation' },
  { id: 'design', label: 'Design', icon: Palette, tags: 'ui design design-tools design-inspiration design-principle colors fonts icons illustration stock-photos logo tools/drawing' },
  { id: 'system-design', label: 'System design', icon: Layers3, tags: 'system-design distributed-systems design-patterns database cache aws/s3 oop' },
  { id: 'ai', label: 'AI & agents', icon: Sparkles, tags: 'ai agent llm mcp prompt' },
  { id: 'cloud', label: 'Cloud & DevOps', icon: Cloud, tags: 'cloud kubernetes docker hosting backend-hosting static-site-hosting infra/deployment azure self-host homelab monitoring github/action baas' },
  { id: 'career', label: 'Interviews & careers', icon: BriefcaseBusiness, tags: 'interview interview/tips interview-questions ds-algo ds-algo/dp ds-algo/binarytree ds-algo/graphs ds-algo/lc lc graphs career jobs remote resume resume-builder resume-scanner-ats career-keeping-up' },
  { id: 'tools', label: 'Developer tools', icon: Wrench, tags: 'tools tools/drawing tools-and-compression apps web-ide ide lint diagram file-sharing github-profile-maker raycast recording download' },
].map(topic => ({ ...topic, tags: new Set(topic.tags.split(' ')) }))

export const quickTopics = ['frontend', 'system-design', 'ai', 'design']
  .flatMap(id => topics.filter(topic => topic.id === id))

const featured = [
  { key: 'excalidraw.com', title: 'Excalidraw', description: 'Sketch diagrams and ideas on a collaborative whiteboard.' },
  { key: 'github.com/donnemartin/system-design-primer', title: 'System Design Primer', description: 'Learn system design concepts and practice interview questions.' },
  { key: 'openalternative.co', title: 'OpenAlternative', description: 'Find open-source alternatives to popular software.' },
  { key: 'lucide.dev', title: 'Lucide', description: 'Browse a library of open-source interface icons.' },
  { key: 'devdocs.io', title: 'DevDocs', description: 'Search documentation for languages, libraries, and tools.' },
  { key: '21st.dev', title: '21st.dev', description: 'Explore a library of React interface components.' },
  { key: 'visualgo.net/en', title: 'VisuAlgo', description: 'See data structures and algorithms in motion.' },
  { key: 'play.tailwindcss.com', title: 'Tailwind Play', description: 'Experiment with Tailwind CSS in an online playground.' },
  { key: 'teachyourselfcs.com', title: 'Teach Yourself Computer Science', description: 'Explore a self-study guide to core computer science subjects.' },
]

const brandNames: Record<string, string> = {
  'animejs.com': 'Anime.js', 'app.wireflow.co': 'Wireflow', 'capacities.io': 'Capacities',
  'carbon.now.sh': 'Carbon', 'dribbble.com': 'Dribbble', 'excalidraw.com': 'Excalidraw',
  'github.com': 'GitHub', 'ihateregex.io': 'iHateRegex', 'jsonresume.org': 'JSON Resume',
  'learn.microsoft.com': 'Microsoft Learn', 'linkedin.com': 'LinkedIn', 'tldraw.com': 'tldraw',
  'techinterviewhandbook.org': 'Tech Interview Handbook', 'x.com': 'X',
  'youtube.com': 'YouTube',
}

const genericTags = new Set(['read', 'youtube', 'video', 'videos', 'twitter', 'github', 'resources'])

function getTitle(host: string, path: string[], tags: string[]) {
  const subject = tags.find(tag => !genericTags.has(tag))
  const topic = subject ? tagLabel(subject) : ''
  const brand = brandNames[host] ?? humanize(host.split('.')[0])
  const last = path[path.length - 1] ?? ''
  const slug = last.replace(/\.(?:html?|md|aspx)$/i, '').replace(/-[0-9a-f]{12,}$/i, '')

  if (host === 'youtube.com' || host === 'youtu.be') {
    const type = path[0] === 'playlist' ? 'playlist' : 'video'
    return topic ? `${topic} · YouTube ${type}` : `YouTube ${type}`
  }
  if (host === 'x.com' || host === 'twitter.com' || host === 'gist.github.com') {
    const kind = host === 'gist.github.com' ? 'Gist' : 'Post'
    return path[0] ? `${topic || kind} · @${path[0]}` : brand
  }
  if (host === 'linkedin.com' && path[0] === 'posts' && path[1]) {
    const [author, ...headline] = path[1].split('_')
    const text = headline.join(' ').replace(/-activity-.*$/, '')
    return text ? humanize(text) : `${topic || 'Post'} · ${humanize(author)}`
  }
  if (host === 'github.com' && path[1]) {
    const repo = humanize(path[1])
    const file = path.length > 4 && !/^readme(?:\.|$)/i.test(last) ? humanize(slug) : ''
    return file ? `${repo} · ${file}` : repo
  }
  if (host === 'techinterviewhandbook.org' && slug === 'grind75') return 'Grind 75'
  if (slug && !/^(?:index|home|latest|en|intro|docs|[\da-f]{10,})$/i.test(slug)) {
    return humanize(slug)
  }
  return brand
}

export function normalizeSearch(value: string) {
  return value
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
    .trim()
}

function buildResource(item: { url: string; categories: string[] }, index: number) {
  const address = new URL(item.url)
  const host = address.hostname.replace(/^www\./, '')
  const path = address.pathname.split('/').filter(Boolean)
  const tags = [...new Set(item.categories.map(normalizeTag))]
  const topicIds = topics.filter(topic => tags.some(tag => topic.tags.has(tag))).map(topic => topic.id)
  const featureIndex = featured.findIndex(item => item.key === `${host}${address.pathname.replace(/\/$/, '')}`)
  const feature = featured[featureIndex]
  const title = feature?.title ?? getTitle(host, path, tags)
  const description = feature?.description ?? ''
  const searchText = normalizeSearch([
    title, description, item.url, ...item.categories, ...tags.map(tagLabel),
    ...topics.filter(topic => topicIds.includes(topic.id)).map(topic => topic.label),
  ].join(' '))

  return {
    url: item.url, host, title, description, tags, topicIds, searchText,
    rank: featureIndex === -1 ? featured.length + index : featureIndex,
  }
}

export type Resource = ReturnType<typeof buildResource>

export const catalog = source.map(buildResource).sort((a, b) => a.rank - b.rank)
export const allTags = [...new Set(catalog.flatMap(resource => resource.tags))]
  .sort((a, b) => tagLabel(a).localeCompare(tagLabel(b), 'en'))

export function countFacets(resources: Resource[], property: 'tags' | 'topicIds') {
  const counts = new Map<string, number>()
  for (const resource of resources) {
    for (const value of resource[property]) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return counts
}
