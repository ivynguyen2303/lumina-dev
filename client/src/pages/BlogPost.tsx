import { useRoute } from 'wouter';
import { Link } from 'wouter';
import { Header } from '@/components/header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Calendar, Share2 } from 'lucide-react';
import { blogPosts } from '@/data/blogPosts';
import ReactMarkdown from 'react-markdown';

export default function BlogPost() {
  const [match, params] = useRoute('/blog/:slug');
  
  if (!match || !params?.slug) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Post Not Found</h1>
            <Link href="/blog">
              <Button>← Back to Blog</Button>
            </Link>
          </div>
        </div>
      </>
    );
  }

  const post = blogPosts.find(p => p.slug === params.slug);

  if (!post) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Post Not Found</h1>
            <Link href="/blog">
              <Button>← Back to Blog</Button>
            </Link>
          </div>
        </div>
      </>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const sharePost = () => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: post.excerpt,
        url: window.location.href
      });
    } else {
      // Fallback: copy URL to clipboard
      navigator.clipboard.writeText(window.location.href);
      // You could add a toast notification here
    }
  };

  return (
    <>
      {/* SEO Meta Tags */}
      <title>{post.title} | Lumina Home Inspection Blog</title>
      <meta name="description" content={post.metaDescription} />
      <meta name="keywords" content={post.metaKeywords.join(', ')} />
      
      {/* Open Graph tags for social sharing */}
      <meta property="og:title" content={post.title} />
      <meta property="og:description" content={post.metaDescription} />
      <meta property="og:type" content="article" />
      <meta property="og:url" content={window.location.href} />
      
      {/* Article structured data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          "headline": post.title,
          "description": post.metaDescription,
          "author": {
            "@type": "Organization",
            "name": "Lumina Home Inspections"
          },
          "publisher": {
            "@type": "Organization",
            "name": "Lumina Home Inspections"
          },
          "datePublished": post.publishedAt,
          "dateModified": post.publishedAt,
          "keywords": post.metaKeywords.join(', ')
        })}
      </script>

      <Header />
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <div className="mb-6">
            <Link href="/blog">
              <Button variant="outline" className="flex items-center" data-testid="button-back-to-blog">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Blog
              </Button>
            </Link>
          </div>

          {/* Article Header */}
          <article className="bg-white rounded-lg shadow-sm p-8 mb-8">
            <div className="mb-6">
              {/* Meta Information */}
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span data-testid="text-article-date">{formatDate(post.publishedAt)}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    <span data-testid="text-article-reading-time">{post.readingTime} min read</span>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={sharePost}
                  className="flex items-center"
                  data-testid="button-share-article"
                >
                  <Share2 className="h-4 w-4 mr-1" />
                  Share
                </Button>
              </div>

              {/* Title */}
              <h1 className="text-4xl font-bold text-gray-900 mb-4" data-testid="text-article-title">
                {post.title}
              </h1>

              {/* Excerpt */}
              <p className="text-xl text-gray-600 mb-6" data-testid="text-article-excerpt">
                {post.excerpt}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-8">
                {post.tags.map(tag => (
                  <Badge 
                    key={tag} 
                    variant="secondary"
                    data-testid={`badge-article-tag-${tag.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Article Content */}
            <div 
              className="prose prose-lg max-w-none"
              data-testid="content-article-body"
            >
              <ReactMarkdown
                components={{
                  h1: ({children}) => <h1 className="text-3xl font-bold text-gray-900 mt-8 mb-4">{children}</h1>,
                  h2: ({children}) => <h2 className="text-2xl font-bold text-gray-900 mt-6 mb-3">{children}</h2>,
                  h3: ({children}) => <h3 className="text-xl font-semibold text-gray-900 mt-5 mb-2">{children}</h3>,
                  p: ({children}) => <p className="text-gray-700 mb-4 leading-relaxed">{children}</p>,
                  ul: ({children}) => <ul className="list-disc pl-6 mb-4 space-y-2">{children}</ul>,
                  ol: ({children}) => <ol className="list-decimal pl-6 mb-4 space-y-2">{children}</ol>,
                  li: ({children}) => <li className="text-gray-700">{children}</li>,
                  strong: ({children}) => <strong className="font-semibold text-gray-900">{children}</strong>,
                  blockquote: ({children}) => <blockquote className="border-l-4 border-primary pl-4 italic text-gray-600 my-4">{children}</blockquote>,
                  code: ({children}) => <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">{children}</code>,
                }}
              >
                {post.content}
              </ReactMarkdown>
            </div>

            {/* Article Footer */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Published by <span className="font-medium text-gray-900">Lumina Home Inspections</span>
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={sharePost}
                  className="flex items-center"
                  data-testid="button-share-article-footer"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Article
                </Button>
              </div>
            </div>
          </article>

          {/* Related Articles */}
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6" data-testid="text-related-articles-title">
              Related Articles
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {blogPosts
                .filter(p => p.id !== post.id && p.tags.some(tag => post.tags.includes(tag)))
                .slice(0, 4)
                .map(relatedPost => (
                  <div key={relatedPost.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow" data-testid={`card-related-post-${relatedPost.id}`}>
                    <h3 className="font-semibold text-gray-900 mb-2" data-testid={`text-related-post-title-${relatedPost.id}`}>
                      <Link href={`/blog/${relatedPost.slug}`} className="hover:text-primary transition-colors">
                        {relatedPost.title}
                      </Link>
                    </h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2" data-testid={`text-related-post-excerpt-${relatedPost.id}`}>
                      {relatedPost.excerpt}
                    </p>
                    <div className="flex items-center text-xs text-gray-500">
                      <Clock className="h-3 w-3 mr-1" />
                      <span>{relatedPost.readingTime} min read</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}