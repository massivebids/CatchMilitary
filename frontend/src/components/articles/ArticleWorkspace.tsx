
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  Check,
  X,
  Tag,
} from 'lucide-react';
import type {
  Article,
  ArticleCategory,
  ArticleSource,
} from '../../types';
import {
  fetchArticles,
  fetchArticleCategories,
  fetchArticleSources,
  approveArticle,
  rejectArticle,
  classifyArticle,
} from '../../services/intelligenceApi';

interface ArticleWorkspaceProps {
  mode: 'latest' | 'admin';
}

type ArticleStatus =
  | 'automatic'
  | 'review'
  | 'unclassified'
  | 'rejected';

const PAGE_SIZE = 20;

function formatDate(value: string | null): string {
  if (!value) return 'DATE UNAVAILABLE';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'DATE UNAVAILABLE';

  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function getStatusLabel(status: Article['classificationStatus']): string {
  if (status === 'automatic') return 'AUTOMATIC';
  if (status === 'review') return 'REQUIRES REVIEW';
  if (status === 'rejected') return 'REJECTED';
  return 'UNCLASSIFIED';
}

function getPublicationStatusLabel(
  status: Article['publicationStatus']
): string {
  if (status === 'published') return 'PUBLISHED';
  if (status === 'pending') return 'PENDING PUBLICATION';
  return 'UNPUBLISHED';
}

export function ArticleWorkspace({ mode }: ArticleWorkspaceProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [sources, setSources] = useState<ArticleSource[]>([]);

  const [status, setStatus] = useState<ArticleStatus>('review');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [source, setSource] = useState('');
  const [page, setPage] = useState(1);

  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [busyArticleId, setBusyArticleId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<
    Record<number, string>
  >({});

  const requestIdRef = useRef(0);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchArticleCategories(),
      fetchArticleSources(),
    ])
      .then(([categoryData, sourceData]) => {
        if (!active) return;
        setCategories(categoryData);
        setSources(sourceData);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load article filters.'
        );
      });

    return () => {
      active = false;
    };
  }, []);

  const loadArticles = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError(null);

    try {
      const data = await fetchArticles({
        page,
        limit: PAGE_SIZE,
        status: mode === 'admin' ? status : undefined,
        publicationStatus:
          mode === 'latest' ? 'published' : undefined,
        category: category ? Number(category) : undefined,
        source: source ? Number(source) : undefined,
        q: search.trim() || undefined,
      });

      if (requestId !== requestIdRef.current) return;

      setArticles(data.items);
      setTotalItems(data.pagination.totalItems);
      setTotalPages(data.pagination.totalPages);
    } catch (err: unknown) {
      if (requestId !== requestIdRef.current) return;

      setArticles([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to retrieve articles from the backend.'
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, status, category, source, search, mode]);

  useEffect(() => {
    void loadArticles();

    return () => {
      requestIdRef.current += 1;
    };
  }, [loadArticles]);

  const handleStatusChange = (nextStatus: ArticleStatus) => {
    setStatus(nextStatus);
    setPage(1);
    setActionError(null);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const handleSourceChange = (value: string) => {
    setSource(value);
    setPage(1);
  };

  const handleApprove = async (id: number) => {
    setBusyArticleId(id);
    setActionError(null);

    try {
      await approveArticle(id);
      await loadArticles();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to approve article.'
      );
    } finally {
      setBusyArticleId(null);
    }
  };

  const handleReject = async (id: number) => {
    setBusyArticleId(id);
    setActionError(null);

    try {
      await rejectArticle(id);
      await loadArticles();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to reject article.'
      );
    } finally {
      setBusyArticleId(null);
    }
  };

  const handleClassify = async (id: number) => {
    const selectedCategory = selectedCategories[id];

    if (!selectedCategory) {
      setActionError('Please select a category first.');
      return;
    }

    setBusyArticleId(id);
    setActionError(null);

    try {
      await classifyArticle(id, Number(selectedCategory));

      setSelectedCategories((previous) => {
        const updated = { ...previous };
        delete updated[id];
        return updated;
      });

      await loadArticles();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to classify article.'
      );
    } finally {
      setBusyArticleId(null);
    }
  };

  const isAdmin = mode === 'admin';

  const statusTabs: ArticleStatus[] = [
    'review',
    'unclassified',
    'automatic',
    'rejected',
  ];

  return (
    <section className="w-full min-h-[760px] bg-surface p-space-md lg:p-space-lg">
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md border-b border-tactical-border pb-space-md">
        <div className="flex items-start gap-space-sm">
          <div className="p-space-sm bg-primary-container text-primary">
            <Newspaper className="w-6 h-6" aria-hidden="true" />
          </div>

          <div>
            <p className="font-label-sm text-[10px] text-secondary tracking-widest uppercase">
              CATCHMILITARY // INTELLIGENCE FEED
            </p>

            <h1 className="font-headline-sm text-headline-sm text-primary uppercase tracking-wide">
              {isAdmin ? 'NEWSROOM ADMIN' : 'LATEST NEWS'}
            </h1>

            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              {isAdmin
                ? 'Review and monitor incoming defence intelligence articles.'
                : 'Published defence intelligence articles from connected sources.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadArticles()}
          disabled={loading}
          className="flex items-center justify-center gap-space-xs px-space-md py-2 border border-tactical-border bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm text-label-sm uppercase transition-colors disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
          />
          Refresh Feed
        </button>
      </div>

      {/* Classification Filters */}
      {isAdmin && (
        <div className="flex flex-wrap gap-space-xs mt-space-md border-b border-tactical-border pb-space-md">
          {statusTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => handleStatusChange(tab)}
              className={`px-space-md py-2 font-label-sm text-label-sm uppercase border transition-colors ${
                status === tab
                  ? 'bg-primary-container text-on-primary-container border-primary'
                  : 'bg-surface-container text-outline border-tactical-border hover:text-primary'
              }`}
            >
              {tab === 'review'
                ? 'Review Queue'
                : tab === 'unclassified'
                  ? 'Unclassified'
                  : tab === 'automatic'
                    ? 'Automatic'
                    : 'Rejected'}
            </button>
          ))}
        </div>
      )}

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-sm mt-space-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />

          <input
            type="search"
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search articles..."
            className="w-full bg-surface-container border border-tactical-border pl-9 pr-3 py-2 text-on-surface font-body-sm text-body-sm outline-none focus:border-primary"
          />
        </div>

        <select
          value={category}
          onChange={(event) => handleCategoryChange(event.target.value)}
          className="bg-surface-container border border-tactical-border px-3 py-2 text-on-surface font-body-sm text-body-sm outline-none focus:border-primary"
        >
          <option value="">ALL CATEGORIES</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          value={source}
          onChange={(event) => handleSourceChange(event.target.value)}
          className="bg-surface-container border border-tactical-border px-3 py-2 text-on-surface font-body-sm text-body-sm outline-none focus:border-primary"
        >
          <option value="">ALL SOURCES</option>
          {sources.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      {/* Article Count */}
      <div className="flex items-center justify-between mt-space-md mb-space-sm">
        <span className="font-label-sm text-[10px] text-outline uppercase tracking-wider">
          {isAdmin
            ? getStatusLabel(status)
            : 'PUBLISHED ARTICLES'}
        </span>

        <span className="font-label-sm text-label-sm text-secondary tabular-nums-strict">
          {totalItems} ARTICLES
        </span>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="p-space-md bg-surface-container border border-tactical-critical mb-space-md"
        >
          <p className="font-label-sm text-label-sm text-tertiary uppercase">
            ARTICLE RETRIEVAL ERROR
          </p>

          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void loadArticles()}
            className="mt-space-sm text-primary font-label-sm text-label-sm uppercase hover:underline"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Review Action Error */}
      {actionError && (
        <div
          role="alert"
          className="p-space-md mb-space-md border border-tactical-critical bg-surface-container"
        >
          <p className="font-label-sm text-label-sm text-tertiary uppercase">
            REVIEW ACTION ERROR
          </p>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {actionError}
          </p>
        </div>
      )}

      {/* Loading State */}
      {loading && articles.length === 0 && (
        <div className="space-y-space-sm mt-space-md">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 bg-surface-container border border-tactical-border animate-pulse"
            />
          ))}
          <p className="font-label-sm text-label-sm text-outline uppercase">
            RETRIEVING INTELLIGENCE ARTICLES...
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && articles.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-tactical-border bg-surface-container-lowest mt-space-md">
          <Newspaper className="w-10 h-10 text-outline mb-space-sm" />

          <p className="font-label-sm text-label-sm text-outline uppercase">
            NO ARTICLES FOUND
          </p>

          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {isAdmin && status === 'review'
              ? 'No articles currently require review.'
              : 'No articles match the current filters.'}
          </p>
        </div>
      )}

      {/* Article List */}
      <div className="space-y-space-sm">
        {articles.map((article) => {
          const selectedCategory =
            selectedCategories[article.id] ??
            (article.categoryId ? String(article.categoryId) : '');

          const isBusy = busyArticleId === article.id;

          return (
            <article
              key={article.id}
              className="bg-surface-container-lowest border border-tactical-border hover:border-primary/50 transition-colors p-space-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-space-xs mb-space-sm">
                <div className="flex flex-wrap items-center gap-space-xs">
                  <span className="px-2 py-1 bg-primary-container text-on-primary-container font-label-sm text-[10px] uppercase font-semibold">
                    {article.categoryName ?? 'UNCATEGORIZED'}
                  </span>

                  {isAdmin && (
                    <>
                      <span className="px-2 py-1 bg-surface-container-high text-secondary font-label-sm text-[10px] uppercase">
                        {getStatusLabel(article.classificationStatus)}
                      </span>

                      <span className="px-2 py-1 bg-surface-container-high text-secondary font-label-sm text-[10px] uppercase">
                        {getPublicationStatusLabel(article.publicationStatus)}
                      </span>
                    </>
                  )}

                  <span className="font-label-sm text-[10px] text-outline uppercase">
                    {article.origin ?? 'UNCERTAIN'}
                  </span>
                </div>

                <span className="font-label-sm text-[10px] text-outline tabular-nums-strict">
                  {formatDate(article.publishedAt)}
                </span>
              </div>

              <h2 className="font-body-sm text-on-surface font-semibold leading-relaxed">
                {article.title}
              </h2>

              {article.summary && (
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs leading-relaxed">
                  {article.summary}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-space-sm mt-space-md pt-space-sm border-t border-tactical-border/60">
                <div className="font-label-sm text-[10px] text-outline uppercase">
                  <span>
                    {article.publisherName ??
                      article.sourceName ??
                      'UNKNOWN SOURCE'}
                  </span>
                </div>

                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:text-secondary font-label-sm text-[10px] uppercase font-semibold transition-colors"
                >
                  Read Original
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Admin Review Controls */}
              {isAdmin && (
                <div className="flex flex-col sm:flex-row flex-wrap gap-space-sm mt-space-md pt-space-sm border-t border-tactical-border">
                  <button
                    type="button"
                    onClick={() => void handleApprove(article.id)}
                    disabled={busyArticleId !== null}
                    className="flex items-center justify-center gap-2 px-space-md py-2 bg-primary-container text-on-primary-container border border-primary hover:brightness-110 disabled:opacity-40 font-label-sm text-[10px] uppercase transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {isBusy ? 'Processing...' : 'Approve & Publish'}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleReject(article.id)}
                    disabled={busyArticleId !== null}
                    className="flex items-center justify-center gap-2 px-space-md py-2 bg-surface-container text-tertiary border border-tactical-critical hover:bg-surface-container-high disabled:opacity-40 font-label-sm text-[10px] uppercase transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>

                  <div className="flex flex-1 flex-col sm:flex-row gap-space-xs min-w-0">
                    <select
                      value={selectedCategory}
                      onChange={(event) =>
                        setSelectedCategories((previous) => ({
                          ...previous,
                          [article.id]: event.target.value,
                        }))
                      }
                      disabled={busyArticleId !== null}
                      className="flex-1 min-w-0 bg-surface-container border border-tactical-border px-3 py-2 text-on-surface font-body-sm text-body-sm outline-none focus:border-primary disabled:opacity-40"
                    >
                      <option value="">SELECT CATEGORY</option>
                      {categories.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleClassify(article.id)}
                      disabled={
                        busyArticleId !== null || !selectedCategory
                      }
                      className="flex items-center justify-center gap-2 px-space-md py-2 bg-surface-container-high text-on-surface border border-tactical-border hover:border-primary disabled:opacity-40 font-label-sm text-[10px] uppercase transition-colors"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      Classify (Pending)
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-space-lg pt-space-md border-t border-tactical-border">
          <span className="font-label-sm text-[10px] text-outline uppercase">
            PAGE {page} OF {totalPages}
          </span>

          <div className="flex items-center gap-space-xs">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="p-2 border border-tactical-border bg-surface-container text-on-surface hover:text-primary disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              className="p-2 border border-tactical-border bg-surface-container text-on-surface hover:text-primary disabled:opacity-30"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}