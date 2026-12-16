import { Link } from 'react-router-dom'
import { useGetPostsQuery } from '../../services/blogApi'
import BlogCard from '../BlogCard/BlogCard'
import { getApiErrorMessage } from '../../../../services/api/apiErrorHandler'
import './FeaturedBlogPosts.css'

function FeaturedBlogPosts() {
    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
    } = useGetPostsQuery({ page: 1, limit: 3 })
    const posts = data?.posts ?? []

    return (
        <section className="home-blog" aria-labelledby="home-blog-title">
            <header className="home-blog__header">
                <p className="home-blog__eyebrow">From the journal</p>
                <h2 id="home-blog-title">Latest from our blog</h2>
                <p className="home-blog__description">
                    Ideas, inspiration, and stories from our team.
                </p>
            </header>

            {isLoading ? (
                <ul className="home-blog__grid" aria-label="Loading articles">
                    {Array.from({ length: 3 }, (_, index) => (
                        <li className="home-blog__skeleton" key={index} aria-hidden="true">
                            <span className="home-blog__skeleton-art" />
                            <span className="home-blog__skeleton-line home-blog__skeleton-line--short" />
                            <span className="home-blog__skeleton-line home-blog__skeleton-line--title" />
                            <span className="home-blog__skeleton-line" />
                            <span className="home-blog__skeleton-line home-blog__skeleton-line--short" />
                        </li>
                    ))}
                </ul>
            ) : isError ? (
                <div className="home-blog__status" role="alert">
                    <h3>Articles couldn’t be loaded</h3>
                    <p>{getApiErrorMessage(error).message}</p>
                    <button type="button" onClick={refetch}>
                        Try again
                    </button>
                </div>
            ) : posts.length > 0 ? (
                <ul className="home-blog__grid">
                    {posts.map((post) => (
                        <li key={post.id}>
                            <BlogCard post={post} />
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="home-blog__status">
                    <h3>No articles yet</h3>
                    <p>Check back soon for fresh stories and ideas.</p>
                </div>
            )}

            <div className="home-blog__footer">
                <Link className="home-blog__all-link" to="/blog">
                    View all blogs
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                </Link>
            </div>
        </section>
    )
}

export default FeaturedBlogPosts
