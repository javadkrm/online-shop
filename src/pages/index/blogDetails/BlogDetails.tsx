import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useGetPostByIdQuery } from "../../../features/blog/services/blogApi";
import { getApiErrorMessage } from "../../../services/api/apiErrorHandler";
import "./BlogDetails.scss";

function getReadingTimeMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function BlogDetails() {
  const { id } = useParams();
  const postId = Number(id);
  const isValidPostId = Number.isInteger(postId) && postId > 0;

  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);

  const {
    data: post,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPostByIdQuery(postId, {
    skip: !isValidPostId,
  });

  useEffect(() => {
    setLiked(false);
    setCopied(false);
    setReadProgress(0);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [postId]);

  useEffect(() => {
    if (!post) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(100);
        return;
      }
      const progress = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      setReadProgress(progress);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [post]);

  const readingTime = useMemo(() => {
    if (!post?.body) return 1;
    return getReadingTimeMinutes(post.body);
  }, [post?.body]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!isValidPostId) {
    return (
      <main className="blog-details">
        <div className="blog-details__status" role="alert">
          <span className="blog-details__status-icon" aria-hidden="true">
            !
          </span>
          <h1>Invalid article link</h1>
          <p>The article address you entered is not valid.</p>
          <div className="blog-details__status-actions">
            <Link className="blog-details__back-button" to="/blog">
              Back to all articles
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="blog-details">
        <div
          className="blog-details__loading"
          aria-label="Loading article"
          aria-busy="true"
        >
          <span className="blog-details__loading-art" />
          <div className="blog-details__loading-body">
            <span className="blog-details__loading-line blog-details__loading-line--short" />
            <span className="blog-details__loading-line blog-details__loading-line--title" />
            <span className="blog-details__loading-line" />
            <span className="blog-details__loading-line" />
            <span className="blog-details__loading-line blog-details__loading-line--medium" />
          </div>
        </div>
      </main>
    );
  }

  if (isError || !post) {
    return (
      <main className="blog-details">
        <div className="blog-details__status" role="alert">
          <span className="blog-details__status-icon" aria-hidden="true">
            !
          </span>
          <h1>Article unavailable</h1>
          <p>{getApiErrorMessage(error).message}</p>
          <div className="blog-details__status-actions">
            <button
              className="blog-details__back-button"
              type="button"
              onClick={refetch}
            >
              Try again
            </button>
            <Link className="blog-details__secondary-link" to="/blog">
              Back to all articles
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const displayLikes = post.reactions.likes + (liked ? 1 : 0);
  const initialLetter = post.title?.trim()?.charAt(0)?.toUpperCase() || "J";

  return (
    <main className="blog-details">
      <div className="blog-details__progress" aria-hidden="true">
        <div
          className="blog-details__progress-bar"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <nav className="blog-details__topbar" aria-label="Article navigation">
        <Link className="blog-details__back-link" to="/blog">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 18-6-6 6-6M9 12h12" />
          </svg>
          All articles
        </Link>

        <button
          type="button"
          className={`blog-details__share-btn ${copied ? "is-copied" : ""}`}
          onClick={handleCopyLink}
        >
          {copied ? (
            <>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Link copied
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
              Copy link
            </>
          )}
        </button>
      </nav>

      <article className="blog-details__article">
        <div className="blog-details__cover" aria-hidden="true">
          <span className="blog-details__cover-mark">{initialLetter}</span>
          <span className="blog-details__cover-label">
            JOURNAL <span>/</span> #{String(post.id).padStart(2, "0")}
          </span>
        </div>

        <div className="blog-details__body">
          <header className="blog-details__header">
            {post.tags.length > 0 && (
              <div className="blog-details__tags" aria-label="Article topics">
                {post.tags.map((tag) => (
                  <span key={tag} className="blog-details__tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <h1 className="blog-details__title">{post.title}</h1>

            <div className="blog-details__meta">
              <div className="blog-details__metrics" aria-label="Article statistics">
                <span className="blog-details__metric">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 3" />
                  </svg>
                  {readingTime} min read
                </span>

                <span className="blog-details__metric">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                  {post.views.toLocaleString()} views
                </span>
              </div>

              <button
                type="button"
                className={`blog-details__like-btn ${liked ? "is-liked" : ""}`}
                aria-pressed={liked}
                onClick={() => setLiked((prev) => !prev)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 0 4-7a3 3 0 0 1 2 3v4h5a3 3 0 0 1 3 3l-1.5 6a2.5 2.5 0 0 1-2.5 2H7" />
                </svg>
                <span>{displayLikes.toLocaleString()}</span>
              </button>
            </div>
          </header>

          <div className="blog-details__content">
            <p>{post.body}</p>
          </div>

          <footer className="blog-details__footer">
            <Link className="blog-details__secondary-link" to="/blog">
              &larr; More articles
            </Link>

            <button
              type="button"
              className="blog-details__top-btn"
              onClick={handleScrollToTop}
            >
              Back to top &uarr;
            </button>
          </footer>
        </div>
      </article>
    </main>
  );
}

export default BlogDetails;