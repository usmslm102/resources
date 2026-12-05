import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import {
  ArrowDown, ArrowDownUp, ArrowUpRight, Bookmark, Check, ChevronDown, Clipboard,
  Code2, FolderOpen, Github, Globe2, Search, SlidersHorizontal, X, Youtube,
} from 'lucide-react'
import {
  allTags, catalog, countFacets, normalizeSearch, quickTopics, tagLabel, topics,
} from './lib/catalog'
import type { Resource } from './lib/catalog'
import './App.css'

const repository = 'https://github.com/usmslm102/resources'
const savedKey = 'resource-library.saved'
const batchSize = 18

function readFilters() {
  const params = new URLSearchParams(window.location.search)
  const topic = params.get('topic')

  return {
    query: params.get('q') ?? '',
    topicId: topics.some(item => item.id === topic) ? topic ?? '' : '',
    tagIds: [...new Set(params.getAll('tag'))].filter(tag => allTags.includes(tag)),
  }
}

function readSaved(value: string | null): Set<string> {
  try {
    const urls: unknown = JSON.parse(value ?? '[]')
    return new Set(Array.isArray(urls) ? urls.filter((url): url is string => typeof url === 'string') : [])
  } catch {
    return new Set()
  }
}

function getSaved() {
  try {
    return readSaved(window.localStorage.getItem(savedKey))
  } catch {
    return new Set<string>()
  }
}

interface ResourceCardProps {
  resource: Resource
  saved: boolean
  selectedTags: string[]
  onSave: (resource: Resource) => void
  onCopy: (resource: Resource) => void
  onTag: (tag: string) => void
}

function ResourceCard({ resource, saved, selectedTags, onSave, onCopy, onTag }: ResourceCardProps) {
  const TopicIcon = topics.find(topic => topic.id === resource.topicIds[0])?.icon ?? Globe2
  const Icon = resource.host === 'github.com' ? Github
    : resource.host === 'youtube.com' || resource.host === 'youtu.be' ? Youtube
      : TopicIcon

  return (
    <article className="resource-card">
      <div className="card-top">
        <span className="resource-icon" aria-hidden="true"><Icon size={19} strokeWidth={1.8} /></span>
      </div>
      <h3>
        <a className="resource-link" href={resource.url} target="_blank" rel="noopener noreferrer">
          <span>{resource.title}</span>
          <ArrowUpRight size={17} aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </h3>
      <p className="resource-source">{resource.host}</p>
      {resource.description && <p className="resource-description">{resource.description}</p>}
      <div className="card-actions">
        <button
          className="icon-button save-button"
          type="button"
          aria-label={`Save ${resource.title}`}
          aria-pressed={saved}
          title={saved ? 'Remove from saved' : 'Save resource'}
          onClick={() => onSave(resource)}
        >
          <Bookmark size={18} aria-hidden="true" />
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label={`Copy link to ${resource.title}`}
          title="Copy link"
          onClick={() => onCopy(resource)}
        >
          <Clipboard size={17} aria-hidden="true" />
        </button>
      </div>
      {resource.tags.length > 0 && (
        <div className="card-tags" aria-label="Resource tags">
          {resource.tags.map(tag => (
            <button
              className="card-tag"
              key={tag}
              type="button"
              aria-label={`Filter by ${tagLabel(tag)}`}
              aria-pressed={selectedTags.includes(tag)}
              onClick={() => onTag(tag)}
            >
              {tagLabel(tag)}
            </button>
          ))}
        </div>
      )}
    </article>
  )
}

function App() {
  const [filters, setFilters] = useState(readFilters)
  const { query, topicId, tagIds } = filters
  const [view, setView] = useState<'explore' | 'saved'>('explore')
  const [saved, setSaved] = useState(getSaved)
  const [sort, setSort] = useState<'recommended' | 'name'>('recommended')
  const [limit, setLimit] = useState(batchSize)
  const [tagQuery, setTagQuery] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)
  const resultsHeading = useRef<HTMLHeadingElement>(null)
  const resultsList = useRef<HTMLUListElement>(null)
  const noticeTimeout = useRef<number | undefined>(undefined)

  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.delete('q')
    url.searchParams.delete('topic')
    url.searchParams.delete('tag')

    if (view === 'explore') {
      if (query.trim()) url.searchParams.set('q', query.trim())
      if (topicId) url.searchParams.set('topic', topicId)
      for (const tag of tagIds) url.searchParams.append('tag', tag)
    }

    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url)
  }, [query, tagIds, topicId, view])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return

      event.preventDefault()
      searchInput.current?.focus()
    }

    function onStorage(event: StorageEvent) {
      if (event.key === savedKey || event.key === null) setSaved(readSaved(event.newValue))
    }

    function onPopState() {
      setView('explore')
      setFilters(readFilters())
      setLimit(batchSize)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('storage', onStorage)
    window.addEventListener('popstate', onPopState)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('popstate', onPopState)
      window.clearTimeout(noticeTimeout.current)
    }
  }, [])

  const savedResources = useMemo(() => catalog.filter(resource => saved.has(resource.url)), [saved])
  const queryTokens = normalizeSearch(query).split(' ').filter(Boolean)
  const matchingSearch = (view === 'saved' ? savedResources : catalog)
    .filter(resource => queryTokens.every(token => resource.searchText.includes(token)))
  const matchingTopic = topicId
    ? matchingSearch.filter(resource => resource.topicIds.includes(topicId))
    : matchingSearch
  const selectedTopic = topics.find(topic => topic.id === topicId)
  const filtered = tagIds.length
    ? matchingTopic.filter(resource => resource.tags.some(tag => tagIds.includes(tag)))
    : matchingTopic
  const results = sort === 'name'
    ? [...filtered].sort((a, b) => a.title.localeCompare(b.title, 'en'))
    : filtered
  const topicCounts = countFacets(matchingSearch, 'topicIds')
  const tagCounts = countFacets(matchingTopic, 'tags')
  const tagSearch = normalizeSearch(tagQuery)
  const visibleTags = allTags.filter(tag => {
    const matchesTagSearch = normalizeSearch(`${tag} ${tagLabel(tag)}`).includes(tagSearch)
    return matchesTagSearch && (tagCounts.has(tag) || tagIds.includes(tag))
  })
  const filterCount = tagIds.length + Number(Boolean(topicId))
  const hasFilters = Boolean(query.trim()) || filterCount > 0
  const title = view === 'saved' ? 'Saved resources'
    : selectedTopic?.label ?? (query.trim() ? 'Search results' : 'All resources')

  function focusResults() {
    requestAnimationFrame(() => {
      resultsHeading.current?.focus({ preventScroll: true })
      resultsHeading.current?.scrollIntoView({ block: 'start' })
    })
  }

  function updateFilters(next: Partial<typeof filters>) {
    setFilters(current => ({ ...current, ...next }))
    setLimit(batchSize)
  }

  function clearFilters() {
    updateFilters({ query: '', topicId: '', tagIds: [] })
    setTagQuery('')
  }

  function openView(next: typeof view) {
    setView(next)
    if (view !== next) clearFilters()
    focusResults()
  }

  function chooseTopic(id: string) {
    updateFilters({ topicId: id, tagIds: [] })
    setTagQuery('')
  }

  function openQuickTopic(id: string) {
    setView('explore')
    updateFilters({ query: '', topicId: id, tagIds: [] })
    setTagQuery('')
    focusResults()
  }

  function toggleTag(tag: string, jump = false) {
    updateFilters({ tagIds: tagIds.includes(tag) ? tagIds.filter(id => id !== tag) : [...tagIds, tag] })
    if (jump) focusResults()
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    focusResults()
  }

  function notify(message: string) {
    window.clearTimeout(noticeTimeout.current)
    setNotice(message)
    noticeTimeout.current = window.setTimeout(() => setNotice(''), 2800)
  }

  function toggleSaved(resource: Resource) {
    const next = new Set(saved)
    const wasSaved = next.delete(resource.url)
    if (!wasSaved) next.add(resource.url)
    setSaved(next)

    try {
      window.localStorage.setItem(savedKey, JSON.stringify([...next]))
      notify(wasSaved ? 'Removed from saved resources.' : 'Added to saved resources.')
    } catch {
      notify('Updated for this visit. Browser storage is unavailable.')
    }

    if (view === 'saved') focusResults()
  }

  async function copyResource(resource: Resource) {
    try {
      await navigator.clipboard.writeText(resource.url)
      notify('Link copied.')
    } catch {
      notify('Copy failed. Open the resource to copy its address.')
    }
  }

  function loadMore(event: MouseEvent<HTMLButtonElement>) {
    setLimit(limit + batchSize)
    if (event.detail === 0 || limit + batchSize >= results.length) {
      requestAnimationFrame(() => {
        resultsList.current?.children[limit]?.querySelector('a')?.focus()
      })
    }
  }

  return (
    <>
      <a className="skip-link" href="#results">Skip to resources</a>
      <header className="site-header">
        <div className="frame header-content">
          <a className="brand" href={window.location.pathname}>
            <span className="brand-icon"><Code2 size={23} strokeWidth={2.25} aria-hidden="true" /></span>
            <span>Resource Library</span>
          </a>
          <nav className="site-nav" aria-label="Main navigation">
            <button type="button" className="nav-item" aria-current={view === 'explore' ? 'page' : undefined} onClick={() => openView('explore')}>
              Explore
            </button>
            <button type="button" className="nav-item" aria-current={view === 'saved' ? 'page' : undefined} onClick={() => openView('saved')}>
              <Bookmark size={17} aria-hidden="true" />
              Saved
              {savedResources.length > 0 && <span className="saved-count">{savedResources.length}</span>}
            </button>
            <a className="nav-item github-nav" href={repository} target="_blank" rel="noopener noreferrer" aria-label="View project on GitHub (opens in a new tab)">
              <Github size={18} aria-hidden="true" /><span>GitHub</span><ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="frame hero-inner">
            <div className="hero-art" aria-hidden="true" />
            <div className="hero-copy">
              <h1 id="hero-title">Resources for <span>builders.</span></h1>
              <p className="hero-description">A curated library of tools, guides, and references for developers and designers.</p>

              <form className="resource-search" role="search" onSubmit={submitSearch}>
                <Search className="search-icon" size={22} strokeWidth={1.9} aria-hidden="true" />
                <label className="sr-only" htmlFor="resource-search">Search {view === 'saved' ? 'saved resources' : 'resources'}</label>
                <input
                  ref={searchInput}
                  id="resource-search"
                  type="search"
                  placeholder={view === 'saved' ? 'Search your saved list…' : 'Search resources…'}
                  value={query}
                  onChange={event => updateFilters({ query: event.target.value })}
                />
                {query ? (
                  <button type="button" className="search-clear" aria-label="Clear search" onClick={() => {
                    updateFilters({ query: '' })
                    searchInput.current?.focus()
                  }}><X size={18} aria-hidden="true" /></button>
                ) : <kbd aria-hidden="true">/</kbd>}
                <button type="submit" className="search-submit">Search</button>
              </form>

              <div className="quick-topics" aria-label="Popular topics">
                <span>Popular</span>
                {quickTopics.map(topic => (
                  <button
                    key={topic.id}
                    type="button"
                    aria-pressed={view === 'explore' && topicId === topic.id}
                    onClick={() => openQuickTopic(topic.id)}
                  >
                    {topic.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="frame directory">
          <button
            className="mobile-filters"
            type="button"
            aria-controls="directory-filters"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <SlidersHorizontal size={18} aria-hidden="true" /> Filters{filterCount > 0 && ` (${filterCount})`}
            <ChevronDown size={17} aria-hidden="true" />
          </button>

          <aside className={`directory-filters${filtersOpen ? ' is-open' : ''}`} id="directory-filters" aria-label="Resource filters">
            <div className="side-content">
              <h2>Browse topics</h2>
              <div className="topic-list">
                <button type="button" className="topic-button" aria-pressed={!topicId} onClick={() => chooseTopic('')}>
                  <FolderOpen size={18} aria-hidden="true" />
                  <span>{view === 'saved' ? 'All saved' : 'All resources'}</span>
                  <span className="topic-count">{matchingSearch.length}</span>
                </button>
                {topics.map(({ id, label, icon: Icon }) => (
                  <button type="button" className="topic-button" key={id} aria-pressed={topicId === id} onClick={() => chooseTopic(id)}>
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                    <span>{label}</span>
                    <span className="topic-count">{topicCounts.get(id) ?? 0}</span>
                  </button>
                ))}
              </div>
              <details className="tag-filters">
                <summary>Filter by tag <ChevronDown size={17} aria-hidden="true" /></summary>
                <div className="tag-filter-inner">
                  <label className="sr-only" htmlFor="tag-search">Find a tag</label>
                  <input id="tag-search" type="search" placeholder="Find a tag…" value={tagQuery} onChange={event => setTagQuery(event.target.value)} />
                  {visibleTags.length ? (
                    <>
                      <p className="tag-help">Choose any tags to match.</p>
                      <div className="tag-list">
                        {visibleTags.map(tag => (
                          <label key={tag} className="tag-option">
                            <input type="checkbox" checked={tagIds.includes(tag)} onChange={() => toggleTag(tag)} />
                            <span>{tagLabel(tag)}</span>
                            <span className="topic-count">{tagCounts.get(tag) ?? 0}</span>
                          </label>
                        ))}
                      </div>
                    </>
                  ) : <p className="tag-help">No matching tags.</p>}
                </div>
              </details>
              <button className="mobile-filter-done" type="button" onClick={() => {
                setFiltersOpen(false)
                focusResults()
              }}>
                Show {results.length} {results.length === 1 ? 'resource' : 'resources'}
              </button>
            </div>
          </aside>

          <section className="results" aria-labelledby="results">
            <div className="results-header">
              <div>
                <h2 id="results" ref={resultsHeading} tabIndex={-1}>{title}</h2>
                <p className="result-count" role="status">
                  {results.length} {results.length === 1 ? 'resource' : 'resources'}
                  {query.trim() && <> matching <strong>“{query.trim()}”</strong></>}
                </p>
              </div>
              {results.length > 1 && (
                <label className="sort-control">
                  <ArrowDownUp size={15} aria-hidden="true" />
                  <span className="sr-only">Sort resources</span>
                  <select value={sort} onChange={event => {
                    setSort(event.target.value === 'name' ? 'name' : 'recommended')
                    setLimit(batchSize)
                  }}>
                    <option value="recommended">Recommended</option>
                    <option value="name">Name A–Z</option>
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
              )}
            </div>

            {hasFilters && (
              <div className="active-filters" aria-label="Active filters">
                {selectedTopic && <button type="button" onClick={() => {
                  updateFilters({ topicId: '' })
                  focusResults()
                }} aria-label={`Remove topic ${selectedTopic.label}`}>{selectedTopic.label}<X size={14} aria-hidden="true" /></button>}
                {tagIds.map(tag => <button type="button" key={tag} onClick={() => toggleTag(tag, true)} aria-label={`Remove tag ${tagLabel(tag)}`}>{tagLabel(tag)}<X size={14} aria-hidden="true" /></button>)}
                <button className="clear-filters" type="button" onClick={() => {
                  clearFilters()
                  focusResults()
                }}>Clear filters</button>
              </div>
            )}

            {results.length ? (
              <>
                <ul className="resource-grid" role="list" ref={resultsList}>
                  {results.slice(0, limit).map(resource => (
                    <li key={resource.url}>
                      <ResourceCard
                        resource={resource}
                        saved={saved.has(resource.url)}
                        selectedTags={tagIds}
                        onSave={toggleSaved}
                        onCopy={copyResource}
                        onTag={tag => toggleTag(tag, true)}
                      />
                    </li>
                  ))}
                </ul>
                <div className="results-end">
                  <span>Showing {Math.min(limit, results.length)} of {results.length}</span>
                  {limit < results.length && (
                    <button type="button" className="outline-button" onClick={loadMore}>
                      Load more <ArrowDown size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="empty-state">
                {view === 'saved' && !savedResources.length ? (
                  <>
                    <Bookmark size={28} aria-hidden="true" />
                    <h3>No saved resources yet</h3>
                    <p>Use the bookmark button on any resource to keep it here.</p>
                    <button className="outline-button" type="button" onClick={() => openView('explore')}>Explore resources</button>
                  </>
                ) : (
                  <>
                    <Search size={28} aria-hidden="true" />
                    <h3>No matching resources</h3>
                    <p>Try a different search or remove a filter.</p>
                    <button className="outline-button" type="button" onClick={() => {
                      clearFilters()
                      focusResults()
                    }}>Reset search and filters</button>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="frame footer-content">
          <span>Resource Library</span>
          <a href={repository} target="_blank" rel="noopener noreferrer">
            Suggest a resource on GitHub <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </footer>

      <div className="notice-region" role="status">
        {notice && <div className="notice">
          {notice === 'Link copied.' && <Check size={18} aria-hidden="true" />}
          {notice}
        </div>}
      </div>
    </>
  )
}

export default App
